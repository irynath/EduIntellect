package com.eduintellect.service;

import com.eduintellect.dto.SubjectStatsDto;
import com.eduintellect.entity.Subject;
import com.eduintellect.repository.SubjectRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class AnalyticsService {
    
    private final SubjectRepository subjectRepository;
    
    public AnalyticsService(SubjectRepository subjectRepository) {
        this.subjectRepository = subjectRepository;
    }
    
    public SubjectStatsDto getSubjectStats(Long userId) {
        List<Subject> subjects = subjectRepository.findByUserId(userId);
        
        if (subjects.isEmpty()) {
            return new SubjectStatsDto(0L, 0.0, 0L, 0L);
        }
        
        long completed = subjects.stream().mapToLong(s -> 
            s.getCompletedLessons() != null ? s.getCompletedLessons() : 0).sum();
        
        long minutes = subjects.stream().mapToLong(s -> 
            s.getTimeSpent() != null ? s.getTimeSpent() : 0).sum();
        
        double avgPerf = subjects.stream()
            .mapToInt(s -> s.getPerformance() != null ? s.getPerformance() : 0)
            .average().orElse(0);
        
        return new SubjectStatsDto(
            (long) subjects.size(),
            avgPerf,
            completed,
            minutes / 60
        );
    }
}