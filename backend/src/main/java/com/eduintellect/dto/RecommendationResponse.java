package com.eduintellect.dto;

import java.util.List;

public class RecommendationResponse {
    private String weakTopic;
    private List<MaterialDto> recommendedMaterials;
    
    public String getWeakTopic() { return weakTopic; }
    public void setWeakTopic(String weakTopic) { this.weakTopic = weakTopic; }
    public List<MaterialDto> getRecommendedMaterials() { return recommendedMaterials; }
    public void setRecommendedMaterials(List<MaterialDto> recommendedMaterials) { this.recommendedMaterials = recommendedMaterials; }
}