"""
AI Proctoring Monitor Service
Uses OpenCV + MediaPipe for real-time face/behavior detection
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import numpy as np
from PIL import Image
import io
import logging
import google.generativeai as genai
import PyPDF2
import os
import json

from detectors.face_detector import FaceDetector
from detectors.eye_tracker import EyeTracker
from detectors.head_pose import HeadPoseDetector
from ultralytics import YOLO

# Load YOLO model (nano size for fast CPU inference)
try:
    yolo_model = YOLO("yolov8n.pt")
except Exception as e:
    logger.error(f"Failed to load YOLO model: {e}")
    yolo_model = None

app = Flask(__name__)
CORS(app)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configure Gemini
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "AIzaSyBWSkYp1jN3z1WNImJeCw_CdKrDnwsOzE0")
genai.configure(api_key=GEMINI_API_KEY)

# Initialize detectors
face_detector = FaceDetector()
eye_tracker = EyeTracker()
head_pose = HeadPoseDetector()


def decode_image(base64_str: str) -> np.ndarray:
    """Decode base64 image to numpy array"""
    if ',' in base64_str:
        base64_str = base64_str.split(',')[1]
    img_bytes = base64.b64decode(base64_str)
    img = Image.open(io.BytesIO(img_bytes)).convert('RGB')
    return np.array(img)


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'AI Proctoring Monitor'})


@app.route('/generate', methods=['POST'])
def generate():
    """
    Extract text from PDF and generate questions using Gemini.
    """
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file part'}), 400
        
        file = request.files['file']
        count = request.form.get('count', '5') # Default to 5 if not provided
        
        if file.filename == '':
            return jsonify({'error': 'No selected file'}), 400
        
        if not file.filename.endswith('.pdf'):
            return jsonify({'error': 'Invalid file type. Please upload a PDF.'}), 400

        logger.info(f"Received generation request for file: {file.filename} with count: {count}")
        # Extract text from PDF
        pdf_reader = PyPDF2.PdfReader(file)
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        
        logger.info(f"Extracted {len(text)} characters from PDF")
        
        if len(text.strip()) < 50:
            return jsonify({'error': 'PDF content too short or not readable'}), 400

        # LLM Prompting
        logger.info(f"Calling Gemini API with {len(text)} chars of text...")
        # Use classic model and aggressive truncation to bypass strict free tier limits
        truncated_text = text[:10000] 
        
        # Enforce JSON output mode
        generation_config = {
            "response_mime_type": "application/json"
        }
        
        model = genai.GenerativeModel('gemini-flash-latest', generation_config=generation_config)
        
        prompt = f"""
        Extract key technical concepts from the text and generate EXACTLY {count} Multiple Choice Questions.
        
        Format your response as a valid JSON object with:
        - "quizQuestions": A list of EXACTLY {count} objects, each with:
            "question": string,
            "optionA": string,
            "optionB": string,
            "optionC": string,
            "optionD": string,
            "correctOption": "A" or "B" or "C" or "D",
            "topic": string,
            "marks": 1
        - "codingQuestions": [] (Empty list, do not generate any coding questions)

        TEXT TO ANALYZE:
        {truncated_text}
        """

        response = model.generate_content(prompt)
        logger.info("Gemini API response received")
        raw_text = response.text.strip()
        
        # Strip markdown if present
        if raw_text.startswith('```'):
            raw_text = raw_text.split('\n', 1)[-1].rsplit('\n', 1)[0].strip()
        
        try:
            questions = json.loads(raw_text)
            logger.info(f"Successfully generated {len(questions.get('quizQuestions', []))} quiz questions")
            # Ensure codingQuestions exists even if empty
            if "codingQuestions" not in questions:
                questions["codingQuestions"] = []
            return jsonify(questions)
        except Exception as je:
            logger.error(f"JSON Parsing error: {je}. Raw response: {raw_text}")
            return jsonify({'error': 'Failed to parse AI response', 'raw': raw_text}), 500

    except Exception as e:
        logger.error(f"Generation error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/analyze', methods=['POST'])
def analyze():
    """
    Analyze a webcam frame for proctoring violations.
    
    Input: { image: base64_string, sessionId: int }
    Output: { violations: [ { type, severity, description } ] }
    """
    data = request.get_json()
    if not data or 'image' not in data:
        return jsonify({'error': 'No image provided'}), 400

    try:
        image = decode_image(data['image'])
        violations = []

        # Face detection
        logger.info("Attempting face detection...")
        face_result = face_detector.detect(image)
        logger.info(f"Faces detected: {face_result['face_count']}")
        
        if face_result['face_count'] == 0:
            violations.append({
                'type': 'NO_FACE',
                'severity': 'HIGH',
                'description': 'No face detected in frame - candidate may have left screen'
            })
        elif face_result['face_count'] > 1:
            violations.append({
                'type': 'MULTIPLE_FACES',
                'severity': 'HIGH',
                'description': f'{face_result["face_count"]} faces detected - possible unauthorized assistance'
            })

        # Eye tracking (only if exactly one face)
        if face_result['face_count'] == 1:
            eye_result = eye_tracker.analyze(image, face_result.get('landmarks'))
            if eye_result.get('looking_away'):
                violations.append({
                    'type': 'LOOKING_AWAY',
                    'severity': 'MEDIUM',
                    'description': 'Candidate appears to be looking away from screen'
                })

            # Head pose analysis
            pose_result = head_pose.analyze(image, face_result.get('landmarks'))
            if pose_result.get('suspicious_pose'):
                violations.append({
                    'type': 'SUSPICIOUS_MOVEMENT',
                    'severity': 'LOW',
                    'description': f'Unusual head movement detected: {pose_result.get("pose_description", "")}'
                })

        # Phone detection (placeholder)
        detected_phone = _detect_phone_object(image)
        if detected_phone:
             violations.append({
                'type': 'PHONE_DETECTED',
                'severity': 'HIGH',
                'description': 'Mobile phone detected in frame'
            })

        return jsonify({
            'violations': violations,
            'face_count': face_result.get('face_count', 0),
            'analysis_complete': True
        })

    except Exception as e:
        logger.error(f'Analysis error: {e}')
        return jsonify({'violations': [], 'error': str(e)})


@app.route('/detect-phone', methods=['POST'])
def detect_phone():
    """Detect if a phone is visible in frame"""
    data = request.get_json()
    try:
        image = decode_image(data['image'])
        detected = _detect_phone_object(image)
        violations = []
        if detected:
            violations.append({
                'type': 'PHONE_DETECTED',
                'severity': 'HIGH',
                'description': 'Mobile phone detected in frame'
            })
        return jsonify({'violations': violations})
    except Exception as e:
        return jsonify({'violations': [], 'error': str(e)})


def _detect_phone_object(image: np.ndarray) -> bool:
    """Use YOLOv8 to detect mobile phones (COCO class 67)"""
    if yolo_model is None:
        return False
        
    try:
        # Run inference
        results = yolo_model(image, conf=0.45, verbose=False)
        
        # Check for cell phone (class 67 in COCO dataset)
        for r in results:
            boxes = r.boxes
            for box in boxes:
                # Get class ID
                cls_id = int(box.cls[0])
                if cls_id == 67: # 67 is 'cell phone' in standard COCO
                    return True
    except Exception as e:
        logger.error(f"YOLO detection error: {e}")
        
    return False


if __name__ == '__main__':
    logger.info("Starting AI Proctoring Monitor on port 5000")
    app.run(host='0.0.0.0', port=5000, debug=False)
