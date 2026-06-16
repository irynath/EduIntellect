package com.eduintellect.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "test_results")
public class TestResult {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "test_id")
    @JsonIgnore
    private Test test;

   
    @Column(name = "subject_name")
    private String subjectName;

    private Integer score;
    private Integer totalQuestions;
    private LocalDateTime completedAt;
    private Boolean passed;

    @PrePersist
    protected void onCreate() {
        this.completedAt = LocalDateTime.now();
        if (totalQuestions != null && score != null && totalQuestions > 0) {
            this.passed = score >= (totalQuestions * 0.6);
        }
    
        if (test != null && test.getSubject() != null) {
            this.subjectName = test.getSubject();
        }
    }

    // GETTERS/SETTERS
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Test getTest() { return test; }
    public void setTest(Test test) {
        this.test = test;
        if (test != null && test.getSubject() != null) {
            this.subjectName = test.getSubject();
        }
    }
    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }
    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }
    public Integer getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    public Boolean getPassed() { return passed; }
    public void setPassed(Boolean passed) { this.passed = passed; }
}