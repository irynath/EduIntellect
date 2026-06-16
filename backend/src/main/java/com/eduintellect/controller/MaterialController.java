package com.eduintellect.controller;

import com.eduintellect.entity.Material;
import com.eduintellect.entity.Subject;
import com.eduintellect.entity.UserSubject;
import com.eduintellect.repository.MaterialRepository;
import com.eduintellect.repository.SubjectRepository;
import com.eduintellect.repository.UserSubjectRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/materials")
@CrossOrigin(origins = "http://localhost:3000")
public class MaterialController {
    
    private final MaterialRepository materialRepository;
    private final SubjectRepository subjectRepository;
    private final UserSubjectRepository userSubjectRepository;
    
    public MaterialController(MaterialRepository materialRepository, 
                             SubjectRepository subjectRepository,
                             UserSubjectRepository userSubjectRepository) {
        this.materialRepository = materialRepository;
        this.subjectRepository = subjectRepository;
        this.userSubjectRepository = userSubjectRepository;
    }
    
    @GetMapping
    public List<Material> getAll(@RequestParam(required = false) String subject,
                                @RequestParam(required = false) String difficulty,
                                @RequestParam(required = false) String type) {
        List<Material> materials = materialRepository.findAll();
        
        if (subject != null && !subject.isEmpty()) {
            materials = materials.stream()
                .filter(m -> m.getSubject().equals(subject))
                .toList();
        }
        if (difficulty != null && !difficulty.isEmpty()) {
            materials = materials.stream()
                .filter(m -> m.getDifficulty().equals(difficulty))
                .toList();
        }
        if (type != null && !type.isEmpty()) {
            materials = materials.stream()
                .filter(m -> m.getType().equals(type))
                .toList();
        }
        return materials;
    }
    
    @GetMapping("/{id}")
    public Material getById(@PathVariable Long id) {
        return materialRepository.findById(id).orElse(null);
    }
    
    @PostMapping
    public Material createMaterial(@RequestBody Material material) {
        return materialRepository.save(material);
    }
    
@PostMapping("/{id}/complete")
public Material markCompleted(@PathVariable Long id,
                              @RequestParam Long userId,
                              @RequestParam Integer testScore,
                              @RequestParam(required = false) Integer totalQuestions) {
    return materialRepository.findById(id).map(material -> {
        int passingScore = totalQuestions != null ? (int) Math.ceil(totalQuestions * 0.6) : 7;
        if (testScore >= passingScore) {
            material.setCompletedByUser(true);
            material.setIsCompleted(true);
         
        }
        return materialRepository.save(material);
    }).orElse(null);
}
    

    private void updateSubjectProgress(Long userId, String subjectName, Integer testScore, Integer totalQuestions, Integer duration) {
        
        List<UserSubject> userSubjects = userSubjectRepository.findByUserId(userId);
        
        for (UserSubject userSubject : userSubjects) {
            Subject subject = userSubject.getSubject();
            if (subject != null && subject.getName().equalsIgnoreCase(subjectName)) {
              
                int currentLessons = subject.getCompletedLessons() != null ? subject.getCompletedLessons() : 0;
                int totalLessons = subject.getTotalLessons() != null ? subject.getTotalLessons() : 10;
                if (currentLessons < totalLessons) {
                    subject.setCompletedLessons(currentLessons + 1);
                }
                
              
                int currentAvg = subject.getAverageScore() != null ? subject.getAverageScore() : 0;
                int newScore = totalQuestions != null && totalQuestions > 0 
                    ? (int) Math.round((double) testScore / totalQuestions * 100) 
                    : 0;
                subject.setAverageScore((currentAvg + newScore) / 2);
                
               
                subject.setPerformance(newScore);
                
             
                long currentTime = subject.getTimeSpent() != null ? subject.getTimeSpent() : 0L;
                subject.setTimeSpent(currentTime + (duration != null ? duration : 30));
                
                subjectRepository.save(subject);
                System.out.println("✅ Subject progress updated: " + subject.getName() + 
                    " | Lessons: " + subject.getCompletedLessons() + 
                    " | Score: " + subject.getAverageScore() + 
                    " | Time: " + subject.getTimeSpent());
                break;
            }
        }
    }
    
    @PostMapping("/{id}/viewed")
    public Material markViewed(@PathVariable Long id, @RequestParam Long userId) {
        return materialRepository.findById(id).map(material -> {
            material.setViews(material.getViews() + 1);
            return materialRepository.save(material);
        }).orElse(null);
    }
}