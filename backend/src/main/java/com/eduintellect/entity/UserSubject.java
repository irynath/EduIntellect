package com.eduintellect.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_subjects")
public class UserSubject {
    
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "subject_id")
    @JsonIgnore
    private Subject subject;
    
    private String subjectName;
    private String subjectCategory;
    private String subjectIcon;
    private Integer subjectPerformance;
    private Integer subjectCompletedLessons;
    private Integer subjectTotalLessons;
    private Integer subjectAverageScore;
    private Long subjectTimeSpent;
    private String subjectDifficulty;
    
    private LocalDateTime enrolledAt;
    private Integer performance = 0;
    private Integer averageScore = 0;
    private Long timeSpent = 0L;
    
    @PrePersist
    protected void onCreate() {
        this.enrolledAt = LocalDateTime.now();
        populateSubjectFields();
    }
    
@PostLoad
private void populateSubjectFields() {
    if (this.subject != null) {
        this.subjectName = subject.getName();
        this.subjectCategory = subject.getCategory();
        this.subjectIcon = subject.getIcon();
        this.subjectPerformance = subject.getPerformance();
        this.subjectCompletedLessons = subject.getCompletedLessons();
        this.subjectTotalLessons = subject.getTotalLessons();
        this.subjectAverageScore = subject.getAverageScore();
        this.subjectTimeSpent = subject.getTimeSpent();
        this.subjectDifficulty = subject.getDifficulty();
    }
}
    
    // GETTERS
    public Long getId() { return id; }
    public User getUser() { return user; }
    public Subject getSubject() { return subject; }
    
    public String getSubjectName() { return subjectName; }
    public String getSubjectCategory() { return subjectCategory; }
    public String getSubjectIcon() { return subjectIcon; }
    public Integer getSubjectPerformance() { return subjectPerformance; }
    public Integer getSubjectCompletedLessons() { return subjectCompletedLessons; }
    public Integer getSubjectTotalLessons() { return subjectTotalLessons; }
    public Integer getSubjectAverageScore() { return subjectAverageScore; }
    public Long getSubjectTimeSpent() { return subjectTimeSpent; }
    public String getSubjectDifficulty() { return subjectDifficulty; }
    
    public LocalDateTime getEnrolledAt() { return enrolledAt; }
    public Integer getPerformance() { return performance; }
    public Integer getAverageScore() { return averageScore; }
    public Long getTimeSpent() { return timeSpent; }
    
    // SETTERS
    public void setId(Long id) { this.id = id; }
    public void setUser(User user) { this.user = user; }
    public void setSubject(Subject subject) { 
        this.subject = subject;
        populateSubjectFields();
    }
    
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }
    public void setSubjectCategory(String subjectCategory) { this.subjectCategory = subjectCategory; }
    public void setSubjectIcon(String subjectIcon) { this.subjectIcon = subjectIcon; }
    public void setSubjectPerformance(Integer subjectPerformance) { this.subjectPerformance = subjectPerformance; }
    public void setSubjectCompletedLessons(Integer subjectCompletedLessons) { this.subjectCompletedLessons = subjectCompletedLessons; }
    public void setSubjectTotalLessons(Integer subjectTotalLessons) { this.subjectTotalLessons = subjectTotalLessons; }
    public void setSubjectAverageScore(Integer subjectAverageScore) { this.subjectAverageScore = subjectAverageScore; }
    public void setSubjectTimeSpent(Long subjectTimeSpent) { this.subjectTimeSpent = subjectTimeSpent; }
    public void setSubjectDifficulty(String subjectDifficulty) { this.subjectDifficulty = subjectDifficulty; }
    
    public void setEnrolledAt(LocalDateTime enrolledAt) { this.enrolledAt = enrolledAt; }
    public void setPerformance(Integer performance) { this.performance = performance; }
    public void setAverageScore(Integer averageScore) { this.averageScore = averageScore; }
    public void setTimeSpent(Long timeSpent) { this.timeSpent = timeSpent; }
}