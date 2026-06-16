package com.eduintellect.dto;

import com.eduintellect.entity.Material;

public class RecommendationDto {
    private Long id;
    private Material material;
    private String priority;
    private String reason;
    private Double matchScore;
    
    public RecommendationDto() {}
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Material getMaterial() { return material; }
    public void setMaterial(Material material) { this.material = material; }
    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public Double getMatchScore() { return matchScore; }
    public void setMatchScore(Double matchScore) { this.matchScore = matchScore; }
}