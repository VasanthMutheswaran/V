package com.proctoring.service;

import com.proctoring.dto.CandidateDTO;
import com.proctoring.model.Candidate;
import com.proctoring.repository.CandidateRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CandidateService {

    private final CandidateRepository candidateRepository;

    public CandidateService(CandidateRepository candidateRepository) {
        this.candidateRepository = candidateRepository;
    }

    public List<CandidateDTO> getAllCandidates() {
        return candidateRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public CandidateDTO addCandidate(CandidateDTO dto) {
        Candidate candidate = Candidate.builder()
                .name(dto.getName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .status(Candidate.CandidateStatus.PENDING)
                .build();
        return mapToDTO(candidateRepository.save(candidate));
    }

    private CandidateDTO mapToDTO(Candidate c) {
        CandidateDTO dto = new CandidateDTO();
        dto.setId(c.getId());
        dto.setName(c.getName());
        dto.setEmail(c.getEmail());
        dto.setPhone(c.getPhone());
        dto.setStatus(c.getStatus().name());
        return dto;
    }
}
