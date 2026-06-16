package com.eduintellect.controller;

import com.eduintellect.dto.SubjectStatsDto;
import com.eduintellect.entity.Subject;
import com.eduintellect.entity.UserSubject;
import com.eduintellect.repository.SubjectRepository;
import com.eduintellect.repository.UserSubjectRepository;
import com.eduintellect.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/subjects")
@CrossOrigin(origins = "http://localhost:3000")
public class SubjectController {
    
    private final SubjectRepository subjectRepository;
    private final UserSubjectRepository userSubjectRepository;
    private final AnalyticsService analyticsService;
    
    public SubjectController(SubjectRepository subjectRepository, 
                            UserSubjectRepository userSubjectRepository,
                            AnalyticsService analyticsService) {
        this.subjectRepository = subjectRepository;
        this.userSubjectRepository = userSubjectRepository;
        this.analyticsService = analyticsService;
    }
    
    @GetMapping
    public List<Subject> getAll(@RequestParam(required = false) String category) {
        if (category != null && !category.isEmpty() && !category.equals("all")) {
            return subjectRepository.findByCategory(category);
        }
        return subjectRepository.findAll();
    }
    
    @GetMapping("/user/{userId}")
    public List<UserSubject> getUserSubjects(@PathVariable Long userId) {
        return userSubjectRepository.findByUserId(userId);
    }
    
    @PostMapping
    public Subject createSubject(@RequestBody Subject subject) {
        return subjectRepository.save(subject);
    }
    
@PostMapping("/user/{userId}/enroll/{subjectId}")
public ResponseEntity<?> enrollSubject(@PathVariable Long userId, @PathVariable Long subjectId) {
    if (userSubjectRepository.existsByUserIdAndSubjectId(userId, subjectId)) {
        return ResponseEntity.status(409).body("Ви вже обрали цей предмет");
    }
    
    Subject subject = subjectRepository.findById(subjectId)
        .orElseThrow(() -> new RuntimeException("Предмет не знайдено"));
    
    UserSubject userSubject = new UserSubject();
    com.eduintellect.entity.User user = new com.eduintellect.entity.User();
    user.setId(userId);
    userSubject.setUser(user);
    userSubject.setSubject(subject);
    
    return ResponseEntity.ok(userSubjectRepository.save(userSubject));
}
    
    @GetMapping("/user/{userId}/stats")
    public SubjectStatsDto getStats(@PathVariable Long userId) {
        return analyticsService.getSubjectStats(userId);
    }
}