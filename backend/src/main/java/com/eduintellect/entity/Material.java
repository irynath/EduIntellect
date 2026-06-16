package com.eduintellect.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "materials")
public class Material {
    
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private String contentUrl;
    private String type;
    private String subject;
    private String difficulty;
    private Integer duration;
    private Integer lessonNumber;
    private Integer views = 0;
    private Boolean isCompleted = false;
    private Boolean completedByUser = false;
    
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "material_tags", joinColumns = @JoinColumn(name = "material_id"))
    @Column(name = "tag")
    private List<String> tags = new ArrayList<>();
    
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "user_id")
@JsonIgnore  
private User user;

@OneToMany(mappedBy = "material", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
@JsonIgnore 
private List<Test> tests;
    
    // GETTERS
    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getContentUrl() { return contentUrl; }
    public String getType() { return type; }
    public String getSubject() { return subject; }
    public String getDifficulty() { return difficulty; }
    public Integer getDuration() { return duration; }
    public Integer getLessonNumber() { return lessonNumber; }
    public Integer getViews() { return views; }
    public Boolean getIsCompleted() { return isCompleted; }
    public Boolean getCompletedByUser() { return completedByUser; }
    public List<String> getTags() {
        if (tags == null) tags = new ArrayList<>();
        return tags;
    }
    public User getUser() { return user; }
    public List<Test> getTests() { return tests; }
    
    // SETTERS
    public void setId(Long id) { this.id = id; }
    public void setTitle(String title) { this.title = title; }
    public void setDescription(String description) { this.description = description; }
    public void setContentUrl(String contentUrl) { this.contentUrl = contentUrl; }
    public void setType(String type) { this.type = type; }
    public void setSubject(String subject) { this.subject = subject; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
    public void setDuration(Integer duration) { this.duration = duration; }
    public void setLessonNumber(Integer lessonNumber) { this.lessonNumber = lessonNumber; }
    public void setViews(Integer views) { this.views = views; }
    public void setIsCompleted(Boolean isCompleted) { this.isCompleted = isCompleted; }
    public void setCompletedByUser(Boolean completedByUser) { this.completedByUser = completedByUser; }
    public void setTags(List<String> tags) { this.tags = tags; }
    public void setUser(User user) { this.user = user; }
    public void setTests(List<Test> tests) { this.tests = tests; }
}