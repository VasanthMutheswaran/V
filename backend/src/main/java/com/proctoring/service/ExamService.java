package com.proctoring.service;

import com.proctoring.dto.*;
import com.proctoring.model.*;
import com.proctoring.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import com.proctoring.repository.CandidateRepository;

@Service
public class ExamService {
        private static final Logger logger = LoggerFactory.getLogger(ExamService.class);

        private final AssessmentCandidateRepository assessmentCandidateRepository;
        private final ExamSessionRepository examSessionRepository;
        private final CodingQuestionRepository codingQuestionRepository;
        private final QuizQuestionRepository quizQuestionRepository;
        private final CodingSubmissionRepository codingSubmissionRepository;
        private final QuizAnswerRepository quizAnswerRepository;
        private final TestCaseRepository testCaseRepository;
        private final CompilerService compilerService;
        private final ResultRepository resultRepository;
        private final ProctoringLogRepository proctoringLogRepository;
        private final CandidateRepository candidateRepository;

        public ExamService(AssessmentCandidateRepository assessmentCandidateRepository,
                        ExamSessionRepository examSessionRepository,
                        CodingQuestionRepository codingQuestionRepository,
                        QuizQuestionRepository quizQuestionRepository,
                        CodingSubmissionRepository codingSubmissionRepository,
                        QuizAnswerRepository quizAnswerRepository,
                        TestCaseRepository testCaseRepository,
                        CompilerService compilerService,
                        ResultRepository resultRepository,
                        ProctoringLogRepository proctoringLogRepository,
                        CandidateRepository candidateRepository) {
                this.assessmentCandidateRepository = assessmentCandidateRepository;
                this.examSessionRepository = examSessionRepository;
                this.codingQuestionRepository = codingQuestionRepository;
                this.quizQuestionRepository = quizQuestionRepository;
                this.codingSubmissionRepository = codingSubmissionRepository;
                this.quizAnswerRepository = quizAnswerRepository;
                this.testCaseRepository = testCaseRepository;
                this.compilerService = compilerService;
                this.resultRepository = resultRepository;
                this.proctoringLogRepository = proctoringLogRepository;
                this.candidateRepository = candidateRepository;
        }

        @Transactional
        public ExamDTO startExam(String testToken, String ip) {
                AssessmentCandidate ac = assessmentCandidateRepository.findByTestToken(testToken)
                                .orElseThrow(() -> new RuntimeException("Invalid or non-existent test token"));

                // Expiry Check
                if (ac.getTokenExpiresAt() != null && ac.getTokenExpiresAt().isBefore(LocalDateTime.now())) {
                        logger.warn("Candidate {} tried to access expired link for token: {}",
                                        ac.getCandidate().getEmail(), testToken);
                        throw new RuntimeException("Assessment link has expired. Please contact the administrator.");
                }

                ExamSession session = examSessionRepository.findByAssessmentCandidateId(ac.getId())
                                .orElseGet(() -> {
                                        ExamSession s = new ExamSession();
                                        s.setAssessmentCandidate(ac);
                                        s.setStartedAt(LocalDateTime.now());
                                        s.setStatus(ExamSession.SessionStatus.IN_PROGRESS);
                                        s.setIpAddress(ip);
                                        return examSessionRepository.save(s);
                                });
                // Update candidate status
                Candidate candidate = ac.getCandidate();
                if (candidate.getStatus() != Candidate.CandidateStatus.IN_PROGRESS &&
                                candidate.getStatus() != Candidate.CandidateStatus.COMPLETED) {
                        candidate.setStatus(Candidate.CandidateStatus.IN_PROGRESS);
                        candidateRepository.save(candidate);
                }

                Assessment a = ac.getAssessment();
                ExamDTO dto = new ExamDTO();
                dto.setSessionId(session.getId());
                dto.setAssessmentTitle(a.getTitle());
                dto.setDurationMinutes(a.getDurationMinutes());
                dto.setCandidateName(ac.getCandidate().getName());

                List<CodingQuestionDTO> codingQuestions = codingQuestionRepository.findByAssessmentId(a.getId())
                                .stream()
                                .map(this::mapToCodingDTO).collect(Collectors.toList());
                List<QuizQuestionDTO> quizQuestions = quizQuestionRepository.findByAssessmentId(a.getId()).stream()
                                .map(this::mapToQuizDTO).collect(Collectors.toList());

                logger.info("Exam started for candidate: {}. Loaded {} coding questions and {} quiz questions.",
                                ac.getCandidate().getName(), codingQuestions.size(), quizQuestions.size());

                dto.setCodingQuestions(codingQuestions);
                dto.setQuizQuestions(quizQuestions);

                return dto;
        }

        @Transactional
        public CodingResultDTO submitCode(CodeSubmissionDTO dto) {
                ExamSession session = examSessionRepository.findById(dto.getSessionId())
                                .orElseThrow(() -> new RuntimeException("Session not found"));
                CodingQuestion q = codingQuestionRepository.findById(dto.getQuestionId())
                                .orElseThrow(() -> new RuntimeException("Question not found"));

                List<TestCase> testCases = testCaseRepository.findByQuestionId(q.getId());
                logger.info("Found {} test cases for question: {}", testCases.size(), q.getTitle());
                int passed = 0;
                String finalVerdict = "ACCEPTED";
                String finalOutput = "";
                String finalError = "";

                if (testCases.isEmpty()) {
                        logger.warn("No test cases found for question {}. Running code once for feedback.", q.getId());
                        // Execute once with no input to give candidate feedback
                        CompilerService.CompilerResult res = compilerService.executeCode(
                                        dto.getSourceCode(), dto.getLanguage(), "", "");
                        finalVerdict = res.verdict();
                        finalOutput = res.output();
                        finalError = res.error();
                } else {
                        for (TestCase tc : testCases) {
                                logger.debug("Running test case - Input: {}, Expected: {}", tc.getInput(),
                                                tc.getExpectedOutput());
                                CompilerService.CompilerResult res = compilerService.executeCode(
                                                dto.getSourceCode(), dto.getLanguage(), tc.getInput(),
                                                tc.getExpectedOutput());
                                logger.info("Test case result - Verdict: {}, Output: {}, Error: {}", res.verdict(),
                                                res.output(), res.error());

                                // Capture output/error from the first failing test case or the first one if all
                                // pass
                                if (finalOutput.isEmpty() && !res.output().isEmpty())
                                        finalOutput = res.output();
                                if (finalError.isEmpty() && !res.error().isEmpty())
                                        finalError = res.error();

                                if ("ACCEPTED".equals(res.verdict())) {
                                        passed++;
                                } else {
                                        finalVerdict = res.verdict();
                                        // On failure, prioritize this failure's output/error
                                        finalOutput = res.output();
                                        finalError = res.error();
                                }
                        }
                }

                int score = testCases.isEmpty() ? 0 : (passed * q.getMarks()) / testCases.size();

                CodingSubmission submission = CodingSubmission.builder()
                                .session(session)
                                .question(q)
                                .language(dto.getLanguage())
                                .sourceCode(dto.getSourceCode())
                                .verdict(finalVerdict)
                                .score(score)
                                .build();
                codingSubmissionRepository.save(submission);

                CodingResultDTO result = new CodingResultDTO();
                result.setVerdict(finalVerdict);
                result.setPassedTestCases(passed);
                result.setTotalTestCases(testCases.size());
                result.setScore(score);
                result.setOutput(finalOutput);
                result.setError(finalError);
                return result;
        }

        @Transactional
        public void submitQuizAnswer(QuizAnswerDTO dto) {
                ExamSession session = examSessionRepository.findById(dto.getSessionId())
                                .orElseThrow(() -> new RuntimeException("Session not found"));
                QuizQuestion q = quizQuestionRepository.findById(dto.getQuestionId())
                                .orElseThrow(() -> new RuntimeException("Question not found"));

                boolean isCorrect = q.getCorrectOption().equalsIgnoreCase(dto.getSelectedOption());

                QuizAnswer answer = QuizAnswer.builder()
                                .session(session)
                                .question(q)
                                .selectedOption(dto.getSelectedOption())
                                .isCorrect(isCorrect)
                                .build();
                quizAnswerRepository.save(answer);
        }

        @Transactional
        public void finalSubmit(Long sessionId) {
                ExamSession session = examSessionRepository.findById(sessionId)
                                .orElseThrow(() -> new RuntimeException("Session not found"));

                logger.info("Final submission received for session: {}", sessionId);

                session.setSubmittedAt(LocalDateTime.now());
                session.setStatus(ExamSession.SessionStatus.SUBMITTED);
                examSessionRepository.save(session);

                List<CodingSubmission> submissions = codingSubmissionRepository.findBySessionId(sessionId);

                // Calculate Coding Score - taking best score per question
                int codingScore = submissions.stream()
                                .collect(Collectors.groupingBy(
                                                s -> s.getQuestion().getId(),
                                                Collectors.maxBy((s1, s2) -> Integer.compare(s1.getScore(),
                                                                s2.getScore()))))
                                .values().stream()
                                .mapToInt(opt -> opt.isPresent() ? opt.get().getScore() : 0)
                                .sum();

                // Calculate Totals and Scores accurately from assessment content
                Assessment assessment = session.getAssessmentCandidate().getAssessment();

                // Quiz Scoring: Sum of marks for CORRECT answers only
                List<QuizQuestion> allQuizQuestions = quizQuestionRepository.findByAssessmentId(assessment.getId());
                int quizTotal = allQuizQuestions.stream().mapToInt(QuizQuestion::getMarks).sum();

                List<QuizAnswer> quizAnswers = quizAnswerRepository.findBySessionId(sessionId);
                int quizScore = quizAnswers.stream()
                                .filter(QuizAnswer::isCorrect)
                                .mapToInt(a -> a.getQuestion().getMarks())
                                .sum();

                // Coding Total: Sum of marks for all coding questions in assessment
                List<CodingQuestion> codingQuestions = codingQuestionRepository.findByAssessmentId(assessment.getId());
                int codingTotal = codingQuestions.stream().mapToInt(CodingQuestion::getMarks).sum();

                // Count proctoring violations
                int violationCount = (int) proctoringLogRepository.countBySessionId(sessionId);

                int rawTotal = quizTotal + codingTotal;
                int rawScore = quizScore + codingScore;

                // Violation Percentage (max 100%)
                int violationPercentage = Math.min(100, Math.round(((float) violationCount / 50.0f) * 100.0f));

                // Calculate base score percentage
                float scorePercentage = rawTotal > 0 ? ((float) rawScore / rawTotal) * 100.0f : 0.0f;

                // Penalize score by violation percentage, keeping it at least 0
                int finalScorePercentage = Math.max(0, Math.round(scorePercentage) - violationPercentage);

                // Use existing result if any, or create new
                Result result = resultRepository.findBySessionId(sessionId).orElse(new Result());
                result.setSession(session);
                result.setQuizScore(quizScore);
                result.setQuizTotal(quizTotal);
                result.setCodingScore(codingScore);
                result.setCodingTotal(codingTotal);
                result.setTotalScore(finalScorePercentage); // Now storing the penalized percentage instead of raw score
                result.setViolationCount(violationCount);
                result.setVerdict("COMPLETED");
                result.setGeneratedAt(LocalDateTime.now());

                resultRepository.save(result);
                logger.info("Submission processed successfully. Result ID: {}", result.getId());

                // Update candidate status
                Candidate candidate = session.getAssessmentCandidate().getCandidate();
                candidate.setStatus(Candidate.CandidateStatus.COMPLETED);
                candidateRepository.save(candidate);
        }

        private CodingQuestionDTO mapToCodingDTO(CodingQuestion q) {
                CodingQuestionDTO dto = new CodingQuestionDTO();
                dto.setId(q.getId());
                dto.setAssessmentId(q.getAssessment().getId());
                dto.setTitle(q.getTitle());
                dto.setDescription(q.getDescription());
                dto.setDifficulty(q.getDifficulty());
                dto.setMarks(q.getMarks());
                dto.setTimeLimitSeconds(q.getTimeLimitSeconds());
                dto.setMemoryLimitMb(q.getMemoryLimitMb());
                dto.setSampleInput(q.getSampleInput());
                dto.setSampleOutput(q.getSampleOutput());

                if (q.getTestCases() != null) {
                        dto.setTestCases(q.getTestCases().stream()
                                        .filter(tc -> !tc.isHidden())
                                        .map(tc -> {
                                                TestCaseDTO tcDto = new TestCaseDTO();
                                                tcDto.setInput(tc.getInput());
                                                tcDto.setExpectedOutput(tc.getExpectedOutput());
                                                tcDto.setHidden(false);
                                                return tcDto;
                                        }).collect(Collectors.toList()));
                }
                return dto;
        }

        private QuizQuestionDTO mapToQuizDTO(QuizQuestion q) {
                QuizQuestionDTO dto = new QuizQuestionDTO();
                dto.setId(q.getId());
                dto.setAssessmentId(q.getAssessment().getId());
                dto.setQuestion(q.getQuestion());
                dto.setOptionA(q.getOptionA());
                dto.setOptionB(q.getOptionB());
                dto.setOptionC(q.getOptionC());
                dto.setOptionD(q.getOptionD());
                dto.setMarks(q.getMarks());
                dto.setTopic(q.getTopic() != null ? q.getTopic() : "General");
                dto.setSectionName(q.getSectionName() != null ? q.getSectionName() : "Main Section");
                return dto;
        }
}
