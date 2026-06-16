package com.eduintellect.dto;

public class MaterialDto {
    private Long id;
    private String title;
    private String description;
    private String contentUrl;
    private String type;
    private String subject;
    private String difficulty;
    private Integer duration;
    
    // ГЕТЕРИ
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getContentUrl() { return contentUrl; }
    public String getType() { return type; }
    public String getSubject() { return subject; }
    public String getDifficulty() { return difficulty; }
    public Integer getDuration() { return duration; }
    
    // СЕТЕРИ
    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setContentUrl(String contentUrl) { this.contentUrl = contentUrl; }
    public void setType(String type) { this.type = type; }
    public void setSubject(String subject) { this.subject = subject; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public void setDuration(Integer duration) { this.duration = duration; }
}