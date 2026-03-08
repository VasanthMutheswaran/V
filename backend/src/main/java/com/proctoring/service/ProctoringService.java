package com.proctoring.service;

import com.proctoring.dto.ProctoringEventDTO;
import com.proctoring.model.ExamSession;
import com.proctoring.model.ProctoringLog;
import com.proctoring.repository.ExamSessionRepository;
import com.proctoring.repository.ProctoringLogRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class ProctoringService {

    private final ProctoringLogRepository proctoringLogRepository;
    private final ExamSessionRepository examSessionRepository;

    public ProctoringService(ProctoringLogRepository proctoringLogRepository,
            ExamSessionRepository examSessionRepository) {
        this.proctoringLogRepository = proctoringLogRepository;
        this.examSessionRepository = examSessionRepository;
    }

    public void logViolation(ProctoringEventDTO dto) {
        ExamSession session = examSessionRepository.findById(dto.getSessionId())
                .orElseThrow(() -> new RuntimeException("Session not found"));

        ProctoringLog log = ProctoringLog.builder()
                .session(session)
                .violationType(dto.getViolationType())
                .severity(dto.getSeverity())
                .description(dto.getDescription())
                .occurredAt(LocalDateTime.now())
                .build();

        proctoringLogRepository.save(log);
    }
}
