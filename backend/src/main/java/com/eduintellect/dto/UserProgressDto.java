package com.eduintellect.dto;

import java.util.List;

public class UserProgressDto {
    
    private Long totalStudyTime;
    private Integer averageScore;
    private Integer completedMaterials;
    private Integer currentStreak;
    private List<SubjectSummaryDto> subjects;
    private List<ActivitySummaryDto> recentActivity;
    
    public Long getTotalStudyTime() { return totalStudyTime; }
    public void setTotalStudyTime(Long totalStudyTime) { this.totalStudyTime = totalStudyTime; }
    public Integer getAverageScore() { return averageScore; }
    public void setAverageScore(Integer averageScore) { this.averageScore = averageScore; }
    public Integer getCompletedMaterials() { return completedMaterials; }
    public void setCompletedMaterials(Integer completedMaterials) { this.completedMaterials = completedMaterials; }
    public Integer getCurrentStreak() { return currentStreak; }
    public void setCurrentStreak(Integer currentStreak) { this.currentStreak = currentStreak; }
    public List<SubjectSummaryDto> getSubjects() { return subjects; }
    public void setSubjects(List<SubjectSummaryDto> subjects) { this.subjects = subjects; }
    public List<ActivitySummaryDto> getRecentActivity() { return recentActivity; }
    public void setRecentActivity(List<ActivitySummaryDto> recentActivity) { this.recentActivity = recentActivity; }
    
    public static class SubjectSummaryDto {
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
        
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getIcon() { return icon; }
        public void setIcon(String icon) { this.icon = icon; }
        public Integer getPerformance() { return performance; }
        public void setPerformance(Integer performance) { this.performance = performance; }
        public Integer getCompletedLessons() { return completedLessons; }
        public void setCompletedLessons(Integer completedLessons) { this.completedLessons = completedLessons; }
        public Integer getTotalLessons() { return totalLessons; }
        public void setTotalLessons(Integer totalLessons) { this.totalLessons = totalLessons; }
        public Integer getAverageScore() { return averageScore; }
        public void setAverageScore(Integer averageScore) { this.averageScore = averageScore; }
        public Long getTimeSpent() { return timeSpent; }
        public void setTimeSpent(Long timeSpent) { this.timeSpent = timeSpent; }
        public String getDifficulty() { return difficulty; }
        public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    }
    
    public static class ActivitySummaryDto {
        private Long id;
        private Long subjectId;
        private String subjectName;  
        private Integer score;
        private Integer totalQuestions;
        private String completedAt;
        
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getSubjectId() { return subjectId; }
        public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }
        public String getSubjectName() { return subjectName; }  
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; } 
        public Integer getScore() { return score; }
        public void setScore(Integer score) { this.score = score; }
        public Integer getTotalQuestions() { return totalQuestions; }
        public void setTotalQuestions(Integer totalQuestions) { this.totalQuestions = totalQuestions; }
        public String getCompletedAt() { return completedAt; }
        public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }
    }
}