package com.eduintellect.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_material_progress")
public class UserMaterialProgress {
    
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "material_id")
    private Material material;
    
    private Boolean isCompleted;
    private LocalDateTime completedAt;
    private Integer testScore;
    
    // GETTERS
    public Long getId() { return id; }
    public User getUser() { return user; }
    public Material getMaterial() { return material; }
    public Boolean getIsCompleted() { return isCompleted; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public Integer getTestScore() { return testScore; }
    
    // SETTERS
    public void setId(Long id) { this.id = id; }
    public void setUser(User user) { this.user = user; }
    public void setMaterial(Material material) { this.material = material; }
    public void setIsCompleted(Boolean isCompleted) { this.isCompleted = isCompleted; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    public void setTestScore(Integer testScore) { this.testScore = testScore; }
}