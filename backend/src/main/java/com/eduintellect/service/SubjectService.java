package com.eduintellect.service;

import com.eduintellect.entity.Subject;
import com.eduintellect.entity.User;
import com.eduintellect.repository.SubjectRepository;
import com.eduintellect.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class SubjectService {
    
    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    
    public SubjectService(SubjectRepository subjectRepository, UserRepository userRepository) {
        this.subjectRepository = subjectRepository;
        this.userRepository = userRepository;
    }
    
    
    public Subject addUserSubject(Long userId, String subjectName, String category, String icon, Integer totalLessons, String difficulty) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("Користувача не знайдено");
        }
        
        
        List<Subject> existing = subjectRepository.findByUserId(userId);
        boolean exists = existing.stream().anyMatch(s -> s.getName().equalsIgnoreCase(subjectName));
        
        if (exists) {
            throw new RuntimeException("Цей предмет вже додано");
        }
        
        Subject newSubject = new Subject();
        newSubject.setName(subjectName);
        newSubject.setCategory(category);
        newSubject.setIcon(icon);
        newSubject.setTotalLessons(totalLessons);
        newSubject.setCompletedLessons(0);
        newSubject.setPerformance(0);
        newSubject.setAverageScore(0);
        newSubject.setTimeSpent(0L);
        newSubject.setDifficulty(difficulty);
        newSubject.setUser(userOpt.get());
        
        return subjectRepository.save(newSubject);
    }
    
    
    public List<Subject> getUserSubjects(Long userId, String category) {
        if (category != null && !category.equals("all")) {
            return subjectRepository.findByUserIdAndCategory(userId, category);
        }
        return subjectRepository.findByUserId(userId);
    }
}