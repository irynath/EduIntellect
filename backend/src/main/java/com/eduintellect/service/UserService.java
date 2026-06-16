package com.eduintellect.service;

import com.eduintellect.dto.UserProgressDto;
import com.eduintellect.entity.*;
import com.eduintellect.repository.*;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final TestResultRepository testResultRepository;
    private final MaterialRepository materialRepository;
    private final UserSubjectRepository userSubjectRepository;

    public UserService(UserRepository userRepository,
            SubjectRepository subjectRepository,
            TestResultRepository testResultRepository,
            MaterialRepository materialRepository,
            UserSubjectRepository userSubjectRepository) {
        this.userRepository = userRepository;
        this.subjectRepository = subjectRepository;
        this.testResultRepository = testResultRepository;
        this.materialRepository = materialRepository;
        this.userSubjectRepository = userSubjectRepository;
    }

    public User findById(Long id) {
        return userRepository.findById(id).orElse(null);
    }

    private int convertTo12PointScale(int percentage) {
        if (percentage >= 90)
            return 12;
        if (percentage >= 85)
            return 11;
        if (percentage >= 80)
            return 10;
        if (percentage >= 75)
            return 9;
        if (percentage >= 70)
            return 8;
        if (percentage >= 65)
            return 7;
        if (percentage >= 60)
            return 6;
        if (percentage >= 50)
            return 5;
        if (percentage >= 40)
            return 4;
        if (percentage >= 30)
            return 3;
        if (percentage >= 20)
            return 2;
        if (percentage >= 10)
            return 1;
        return 0;
    }

    public UserProgressDto getProgress(Long userId) {
        try {
            User user = userRepository.findById(userId).orElse(null);
            if (user == null)
                return null;

            List<UserSubject> userSubjects = userSubjectRepository.findByUserId(userId);
            List<Subject> subjects = userSubjects.stream()
                    .map(us -> {
                        try {
                            return us.getSubject() != null
                                    ? subjectRepository.findById(us.getSubject().getId()).orElse(null)
                                    : null;
                        } catch (Exception e) {
                            return null;
                        }
                    })
                    .filter(s -> s != null)
                    .collect(Collectors.toList());

            List<TestResult> results = testResultRepository.findByUserIdOrderByCompletedAtDesc(userId);

            int averageScorePercent = subjects.isEmpty() ? 0
                    : (int) Math.round(subjects.stream()
                            .mapToInt(s -> s.getAverageScore() != null ? s.getAverageScore() : 0)
                            .average()
                            .orElse(0.0));
            int averageScore12 = convertTo12PointScale(averageScorePercent);

            List<String> userSubjectNames = subjects.stream()
                    .map(Subject::getName)
                    .filter(name -> name != null)
                    .collect(Collectors.toList());

            int completedMaterials = 0;
            if (!userSubjectNames.isEmpty()) {
                completedMaterials = materialRepository.findAll().stream()
                        .filter(m -> Boolean.TRUE.equals(m.getCompletedByUser()))
                        .filter(m -> m.getSubject() != null && userSubjectNames.contains(m.getSubject()))
                        .mapToInt(m -> 1)
                        .sum();
            }

            long totalStudyTime = subjects.stream()
                    .mapToLong(s -> s.getTimeSpent() != null ? s.getTimeSpent() : 0L)
                    .sum();

            UserProgressDto dto = new UserProgressDto();
            dto.setTotalStudyTime(totalStudyTime);
            dto.setAverageScore(averageScore12);
            dto.setCompletedMaterials(completedMaterials);
            dto.setCurrentStreak(user.getCurrentStreak() != null ? user.getCurrentStreak() : 0);

            dto.setSubjects(subjects.stream().map(s -> {
                UserProgressDto.SubjectSummaryDto summary = new UserProgressDto.SubjectSummaryDto();
                summary.setId(s.getId());
                summary.setName(s.getName());
                summary.setCategory(s.getCategory());
                summary.setIcon(s.getIcon());
                summary.setPerformance(s.getPerformance());
                summary.setCompletedLessons(s.getCompletedLessons());
                summary.setTotalLessons(s.getTotalLessons());
                int avgPercent = s.getAverageScore() != null ? s.getAverageScore() : 0;
                summary.setAverageScore(convertTo12PointScale(avgPercent));
                summary.setTimeSpent(s.getTimeSpent());
                summary.setDifficulty(s.getDifficulty());
                return summary;
            }).collect(Collectors.toList()));

            dto.setRecentActivity(results.stream().map(r -> {
                UserProgressDto.ActivitySummaryDto activity = new UserProgressDto.ActivitySummaryDto();
                activity.setId(r.getId());

                String subjectName = r.getSubjectName();
                Long subjectId = null;
                if (subjectName != null && !subjectName.isEmpty()) {
                    Subject found = subjects.stream()
                            .filter(s -> s.getName() != null && s.getName().equals(subjectName))
                            .findFirst()
                            .orElse(null);
                    if (found != null) {
                        subjectId = found.getId();
                    }
                }

                activity.setSubjectId(subjectId);
                activity.setSubjectName(subjectName);

                int scorePercent = r.getTotalQuestions() != null && r.getTotalQuestions() > 0
                        ? (int) Math.round((double) r.getScore() / r.getTotalQuestions() * 100)
                        : 0;
                activity.setScore(convertTo12PointScale(scorePercent));
                activity.setTotalQuestions(r.getTotalQuestions());

                activity.setCompletedAt(r.getCompletedAt() != null
                        ? r.getCompletedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME)
                        : null);
                return activity;
            }).collect(Collectors.toList()));

            return dto;
        } catch (Exception e) {
            System.err.println("Error in getProgress: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }
}