package com.eduintellect.dto;

public class SubjectStatsDto {
    private Long activeSubjects;
    private Double averagePerformance;
    private Long completedLessons;
    private Long totalStudyHours;
    
    public SubjectStatsDto() {}
    
    public SubjectStatsDto(Long activeSubjects, Double averagePerformance, Long completedLessons, Long totalStudyHours) {
        this.activeSubjects = activeSubjects;
        this.averagePerformance = averagePerformance;
        this.completedLessons = completedLessons;
        this.totalStudyHours = totalStudyHours;
    }
    
    public Long getActiveSubjects() { return activeSubjects; }
    public void setActiveSubjects(Long activeSubjects) { this.activeSubjects = activeSubjects; }
    public Double getAveragePerformance() { return averagePerformance; }
    public void setAveragePerformance(Double averagePerformance) { this.averagePerformance = averagePerformance; }
    public Long getCompletedLessons() { return completedLessons; }
    public void setCompletedLessons(Long completedLessons) { this.completedLessons = completedLessons; }
    public Long getTotalStudyHours() { return totalStudyHours; }
    public void setTotalStudyHours(Long totalStudyHours) { this.totalStudyHours = totalStudyHours; }
}