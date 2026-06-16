package com.eduintellect.dto;

import jakarta.validation.constraints.NotNull;

public class TestSubmitDto {
    
    @NotNull private Long userId;
    @NotNull private Long testId;
    @NotNull private Integer score;
    
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public Long getTestId() { return testId; }
    public void setTestId(Long testId) { this.testId = testId; }
    public Integer getScore() { return score; }
    public void setScore(Integer score) { this.score = score; }
}