package com.eduintellect.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "subjects")
public class Subject {
    
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String category;
    private String icon;
    private Integer performance;
    private Integer completedLessons;
    private Integer totalLessons;
    private Integer averageScore;
    private Long timeSpent;
    private String difficulty;
    private LocalDateTime lastStudied;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;
    
    @PrePersist @PreUpdate
    protected void onUpdate() { this.lastStudied = LocalDateTime.now(); }
    
    // GETTERS
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public String getIcon() { return icon; }
    public Integer getPerformance() { return performance; }
    public Integer getCompletedLessons() { return completedLessons; }
    public Integer getTotalLessons() { return totalLessons; }
    public Integer getAverageScore() { return averageScore; }
    public Long getTimeSpent() { return timeSpent; }
    public String getDifficulty() { return difficulty; }
    public LocalDateTime getLastStudied() { return lastStudied; }
    public User getUser() { return user; }
    
    // SETTERS
    public void setId(Long id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setCategory(String category) { this.category = category; }
    public void setIcon(String icon) { this.icon = icon; }
    public void setPerformance(Integer performance) { this.performance = performance; }
    public void setCompletedLessons(Integer completedLessons) { this.completedLessons = completedLessons; }
    public void setTotalLessons(Integer totalLessons) { this.totalLessons = totalLessons; }
    public void setAverageScore(Integer averageScore) { this.averageScore = averageScore; }
    public void setTimeSpent(Long timeSpent) { this.timeSpent = timeSpent; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public void setLastStudied(LocalDateTime lastStudied) { this.lastStudied = lastStudied; }
    public void setUser(User user) { this.user = user; }
}