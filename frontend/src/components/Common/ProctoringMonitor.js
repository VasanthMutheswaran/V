import React, { useRef, useEffect, useCallback, useState } from 'react';
import Webcam from 'react-webcam';
import { examAPI } from '../../services/api';
import { AlertTriangle, Camera, CameraOff, Smartphone, RefreshCw, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProctoringMonitor({ sessionId, onViolation }) {
  const webcamRef = useRef(null);
  const intervalRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [lastViolation, setLastViolation] = useState(null);
  const violationCountRef = useRef(0);

  // Tab switch detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        logViolation('TAB_SWITCH', 'HIGH', 'Candidate switched browser tab or minimized window');
      }
    };

    const handleBlur = () => {
      logViolation('WINDOW_BLUR', 'MEDIUM', 'Browser window lost focus');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [sessionId]);

  // Right-click prevention
  useEffect(() => {
    const prevent = (e) => e.preventDefault();
    document.addEventListener('contextmenu', prevent);
    return () => document.removeEventListener('contextmenu', prevent);
  }, []);

  // Keyboard shortcut prevention
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Block common copy/paste shortcuts and dev tools
      if ((e.ctrlKey && ['c', 'v', 'x', 'u', 'p'].includes(e.key.toLowerCase())) ||
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['i', 'j'].includes(e.key.toLowerCase()))) {
        e.preventDefault();
        logViolation('SHORTCUT_ATTEMPT', 'LOW', `Blocked keyboard shortcut: ${e.key}`);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [sessionId]);

  const logViolation = useCallback(async (type, severity, description) => {
    violationCountRef.current++;
    setLastViolation({ type, severity, description, time: new Date() });

    if (onViolation) onViolation({ type, severity, description });

    if (type === 'PHONE_DETECTED') {
      toast.error(
        (t) => (
          <div className="flex items-center gap-3">
            <Smartphone className="text-red-500 w-8 h-8 animate-bounce" />
            <div>
              <p className="font-bold text-red-600 text-lg">PHONE DETECTED</p>
              <p className="text-sm">Mobile device detected in camera. Please put it away immediately!</p>
            </div>
          </div>
        ),
        {
          duration: 6000,
          style: {
            border: '2px solid #ef4444',
            backgroundColor: '#fee2e2',
            color: '#991b1b',
            minWidth: '400px',
          },
        }
      );
    }

    try {
      // Capture screenshot if camera is active
      let screenshot = null;
      if (webcamRef.current) {
        screenshot = webcamRef.current.getScreenshot();
      }

      await examAPI.logViolation({
        sessionId,
        violationType: type,
        severity,
        description,
        screenshotBase64: screenshot
      });
    } catch (err) {
      console.error('Failed to log violation:', err);
    }
  }, [sessionId, onViolation]);

  // Periodic frame analysis (simulated AI detection)
  useEffect(() => {
    const analyzeFrame = () => {
      if (!webcamRef.current) return;

      const imageSrc = webcamRef.current.getScreenshot();
      if (!imageSrc) return;

      // Send to AI monitor backend
      fetch('http://127.0.0.1:5000/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageSrc, sessionId })
      })
        .then(r => r.json())
        .then(result => {
          if (result.violations && result.violations.length > 0) {
            result.violations.forEach(v => {
              logViolation(v.type, v.severity, v.description);
            });
          }
        })
        .catch(() => {
          // AI monitor might not be running - that's OK in dev
        });
    };

    intervalRef.current = setInterval(analyzeFrame, 5000); // Every 5 seconds
    return () => clearInterval(intervalRef.current);
  }, [sessionId, logViolation]);

  const refreshCamera = () => {
    setCameraActive(false);
    // Force re-render of Webcam by toggling a key if needed, 
    // but react-webcam usually handles stream changes well if we just wait.
    toast.loading('Restarting camera...', { duration: 1000 });
  };

  return (
    <div className="bg-blue-950/40 rounded-3xl overflow-hidden border border-blue-800/50 shadow-2xl group">
      {/* Webcam feed */}
      <div className="relative aspect-[4/3] bg-blue-900/20">
        <Webcam
          ref={webcamRef}
          audio={false}
          screenshotFormat="image/jpeg"
          screenshotQuality={0.7}
          width={320}
          height={240}
          videoConstraints={{ width: 320, height: 240, facingMode: 'user' }}
          onUserMedia={() => setCameraActive(true)}
          onUserMediaError={() => setCameraActive(false)}
          className={`w-full h-full object-cover transition-opacity duration-700 ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
        />

        {!cameraActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-blue-950/80 backdrop-blur-md">
            <CameraOff size={32} className="text-blue-500 mb-4 opacity-50" />
            <p className="text-blue-100/60 text-[10px] font-black uppercase tracking-widest mb-4">Camera Feed Suspended</p>
            <button
              onClick={refreshCamera}
              className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 border border-blue-700 flex items-center gap-2"
            >
              <RefreshCw size={12} /> Restart Feed
            </button>
          </div>
        )}

        {cameraActive && (
          <>
            <div className="absolute top-3 right-3 flex items-center gap-2 bg-blue-950/60 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#ef4444]" />
              <span className="text-[8px] font-black text-white uppercase tracking-wider">Live</span>
            </div>

            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-950 to-transparent p-4">
              <div className="flex items-center gap-2 text-white/80 text-[10px] font-black uppercase tracking-widest">
                <ShieldCheck size={12} className="text-blue-400" />
                <span>AI Vigilance Protocol</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Status */}
      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-xs">Violations Detected</span>
          <span className={`text-xs font-bold ${violationCountRef.current > 0 ? 'text-red-400' : 'text-green-400'}`}>
            {violationCountRef.current}
          </span>
        </div>

        {lastViolation && (
          <div className="bg-red-900 bg-opacity-50 rounded p-2 flex items-start gap-2">
            <AlertTriangle size={12} className="text-red-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-red-300 text-xs font-medium">{lastViolation.type.replace(/_/g, ' ')}</p>
              <p className="text-gray-400 text-xs">{lastViolation.description}</p>
            </div>
          </div>
        )}

        <div className="text-gray-500 text-xs space-y-1">
          <p>✓ Face detection active</p>
          <p>✓ Tab switch monitoring</p>
          <p>✓ Browser focus tracking</p>
        </div>
      </div>
    </div>
  );
}
