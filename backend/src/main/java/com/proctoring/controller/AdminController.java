package com.proctoring.controller;

import com.proctoring.dto.*;
import com.proctoring.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AssessmentService assessmentService;
    private final CandidateService candidateService;
    private final ResultService resultService;

    public AdminController(AssessmentService assessmentService,
            CandidateService candidateService,
            ResultService resultService) {
        this.assessmentService = assessmentService;
        this.candidateService = candidateService;
        this.resultService = resultService;
    }

    // ===== ASSESSMENT ENDPOINTS =====
    @GetMapping("/assessments")
    public ResponseEntity<List<AssessmentDTO>> getAllAssessments() {
        return ResponseEntity.ok(assessmentService.getAllAssessments());
    }

    @PostMapping("/assessments")
    public ResponseEntity<AssessmentDTO> createAssessment(@RequestBody AssessmentDTO dto) {
        return ResponseEntity.ok(assessmentService.createAssessment(dto));
    }

    @GetMapping("/assessments/{id}")
    public ResponseEntity<AssessmentDTO> getAssessment(@PathVariable("id") Long id) {
        return ResponseEntity.ok(assessmentService.getAssessmentById(id));
    }

    @PutMapping("/assessments/{id}")
    public ResponseEntity<AssessmentDTO> updateAssessment(@PathVariable("id") Long id, @RequestBody AssessmentDTO dto) {
        return ResponseEntity.ok(assessmentService.updateAssessment(id, dto));
    }

    @DeleteMapping("/assessments/{id}")
    public ResponseEntity<Void> deleteAssessment(@PathVariable("id") Long id) {
        assessmentService.deleteAssessment(id);
        return ResponseEntity.noContent().build();
    }

    // ===== QUESTION ENDPOINTS =====
    @PostMapping("/assessments/{id}/coding-questions")
    public ResponseEntity<CodingQuestionDTO> addCodingQuestion(@PathVariable("id") Long id,
            @RequestBody CodingQuestionDTO dto) {
        return ResponseEntity.ok(assessmentService.addCodingQuestion(id, dto));
    }

    @PostMapping("/assessments/{id}/quiz-questions")
    public ResponseEntity<QuizQuestionDTO> addQuizQuestion(@PathVariable("id") Long id,
            @RequestBody QuizQuestionDTO dto) {
        return ResponseEntity.ok(assessmentService.addQuizQuestion(id, dto));
    }

    @PostMapping("/generate-from-pdf")
    public ResponseEntity<?> generateFromPdf(@RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            @RequestParam(value = "count", defaultValue = "5") int count) {
        return ResponseEntity.ok(assessmentService.generateQuestionsFromPdf(file, count));
    }

    @PostMapping("/assessments/test-upload")
    public ResponseEntity<String> testUpload(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        System.out.println(
                "DEBUG: Test Upload Success! File: " + file.getOriginalFilename() + " Size: " + file.getSize());
        return ResponseEntity.ok("Received: " + file.getOriginalFilename());
    }

    // ===== CANDIDATE ENDPOINTS =====
    @GetMapping("/candidates")
    public ResponseEntity<List<CandidateDTO>> getAllCandidates() {
        return ResponseEntity.ok(candidateService.getAllCandidates());
    }

    @PostMapping("/candidates")
    public ResponseEntity<CandidateDTO> addCandidate(@RequestBody CandidateDTO dto) {
        return ResponseEntity.ok(candidateService.addCandidate(dto));
    }

    @PostMapping("/assessments/{assessmentId}/invite")
    public ResponseEntity<String> inviteCandidates(@PathVariable("assessmentId") Long assessmentId,
            @RequestBody List<Long> candidateIds) {
        assessmentService.inviteCandidates(assessmentId, candidateIds);
        return ResponseEntity.ok("Invitations sent successfully");
    }

    // ===== RESULTS & PROCTORING =====
    @GetMapping("/assessments/{id}/results")
    public ResponseEntity<List<ResultDTO>> getResults(@PathVariable("id") Long id) {
        return ResponseEntity.ok(resultService.getResultsByAssessment(id));
    }

    @GetMapping("/sessions/{sessionId}/proctoring-logs")
    public ResponseEntity<List<ProctoringLogDTO>> getProctoringLogs(@PathVariable("sessionId") Long sessionId) {
        return ResponseEntity.ok(resultService.getProctoringLogs(sessionId));
    }

    @PostMapping("/results/{sessionId}/verdict")
    public ResponseEntity<ResultDTO> updateVerdict(@PathVariable("sessionId") Long sessionId,
            @RequestBody VerdictRequestDTO dto) {
        return ResponseEntity.ok(resultService.updateVerdictAndNotify(sessionId, dto.getVerdict()));
    }
}
