package com.proctoring.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "results")
public class Result {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", unique = true)
    private ExamSession session;

    private int quizScore;
    private int quizTotal;
    private int codingScore;
    private int codingTotal;
    private int totalScore;
    private int violationCount;
    private String verdict;

    private LocalDateTime generatedAt = LocalDateTime.now();

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public ExamSession getSession() {
        return session;
    }

    public void setSession(ExamSession session) {
        this.session = session;
    }

    public int getQuizScore() {
        return quizScore;
    }

    public void setQuizScore(int quizScore) {
        this.quizScore = quizScore;
    }

    public int getQuizTotal() {
        return quizTotal;
    }

    public void setQuizTotal(int quizTotal) {
        this.quizTotal = quizTotal;
    }

    public int getCodingScore() {
        return codingScore;
    }

    public void setCodingScore(int codingScore) {
        this.codingScore = codingScore;
    }

    public int getCodingTotal() {
        return codingTotal;
    }

    public void setCodingTotal(int codingTotal) {
        this.codingTotal = codingTotal;
    }

    public int getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(int totalScore) {
        this.totalScore = totalScore;
    }

    public int getViolationCount() {
        return violationCount;
    }

    public void setViolationCount(int violationCount) {
        this.violationCount = violationCount;
    }

    public String getVerdict() {
        return verdict;
    }

    public void setVerdict(String verdict) {
        this.verdict = verdict;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public void setGeneratedAt(LocalDateTime generatedAt) {
        this.generatedAt = generatedAt;
    }

    public Result() {
    }

    public static class ResultBuilder {
        private Result instance = new Result();

        public ResultBuilder session(ExamSession s) {
            instance.setSession(s);
            return this;
        }

        public ResultBuilder quizScore(int s) {
            instance.setQuizScore(s);
            return this;
        }

        public ResultBuilder quizTotal(int t) {
            instance.setQuizTotal(t);
            return this;
        }

        public ResultBuilder codingScore(int s) {
            instance.setCodingScore(s);
            return this;
        }

        public ResultBuilder codingTotal(int t) {
            instance.setCodingTotal(t);
            return this;
        }

        public ResultBuilder totalScore(int s) {
            instance.setTotalScore(s);
            return this;
        }

        public ResultBuilder violationCount(int c) {
            instance.setViolationCount(c);
            return this;
        }

        public ResultBuilder verdict(String v) {
            instance.setVerdict(v);
            return this;
        }

        public Result build() {
            return instance;
        }
    }

    public static ResultBuilder builder() {
        return new ResultBuilder();
    }
}
