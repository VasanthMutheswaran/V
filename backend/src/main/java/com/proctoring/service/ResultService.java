package com.proctoring.service;

import com.proctoring.dto.ProctoringLogDTO;
import com.proctoring.dto.ResultDTO;
import com.proctoring.model.ProctoringLog;
import com.proctoring.model.Result;
import com.proctoring.repository.ProctoringLogRepository;
import com.proctoring.repository.ResultRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ResultService {

    private final ResultRepository resultRepository;
    private final ProctoringLogRepository proctoringLogRepository;
    private final EmailService emailService;

    public ResultService(ResultRepository resultRepository,
            ProctoringLogRepository proctoringLogRepository,
            EmailService emailService) {
        this.resultRepository = resultRepository;
        this.proctoringLogRepository = proctoringLogRepository;
        this.emailService = emailService;
    }

    public List<ResultDTO> getResultsByAssessment(Long assessmentId) {
        return resultRepository.findAll().stream()
                .filter(r -> r.getSession().getAssessmentCandidate().getAssessment().getId().equals(assessmentId))
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<ProctoringLogDTO> getProctoringLogs(Long sessionId) {
        return proctoringLogRepository.findBySessionId(sessionId).stream()
                .map(this::mapToLogDTO)
                .collect(Collectors.toList());
    }

    public ResultDTO updateVerdictAndNotify(Long sessionId, String verdict) {
        Result result = resultRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new RuntimeException("Result not found for session " + sessionId));

        result.setVerdict(verdict);
        resultRepository.save(result);

        String candidateEmail = result.getSession().getAssessmentCandidate().getCandidate().getEmail();
        String candidateName = result.getSession().getAssessmentCandidate().getCandidate().getName();

        emailService.sendResultNotification(candidateEmail, candidateName, result.getTotalScore(), verdict);

        return mapToDTO(result);
    }

    private ResultDTO mapToDTO(Result r) {
        ResultDTO dto = new ResultDTO();
        dto.setSessionId(r.getSession().getId());
        dto.setCandidateName(r.getSession().getAssessmentCandidate().getCandidate().getName());
        dto.setCandidateEmail(r.getSession().getAssessmentCandidate().getCandidate().getEmail());

        var cand = r.getSession().getAssessmentCandidate().getCandidate();
        dto.setFirstName(cand.getFirstName());
        dto.setLastName(cand.getLastName());
        dto.setPhone(cand.getPhone());
        dto.setCountryCode(cand.getCountryCode());
        dto.setResumeUrl(cand.getResumeUrl());

        dto.setQuizScore(r.getQuizScore());
        dto.setQuizTotal(r.getQuizTotal());
        dto.setCodingScore(r.getCodingScore());
        dto.setCodingTotal(r.getCodingTotal());
        dto.setTotalScore(r.getTotalScore());
        dto.setViolationCount(r.getViolationCount());
        dto.setVerdict(r.getVerdict());
        dto.setSubmittedAt(r.getSession().getSubmittedAt());
        return dto;
    }

    private ProctoringLogDTO mapToLogDTO(ProctoringLog log) {
        ProctoringLogDTO dto = new ProctoringLogDTO();
        dto.setId(log.getId());
        dto.setViolationType(log.getViolationType());
        dto.setSeverity(log.getSeverity());
        dto.setDescription(log.getDescription());
        dto.setOccurredAt(log.getOccurredAt());
        return dto;
    }
}
