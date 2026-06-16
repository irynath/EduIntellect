package com.eduintellect.service;

import com.eduintellect.dto.RecommendationDto;
import com.eduintellect.entity.*;
import com.eduintellect.repository.*;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class RecommendationService {

    private final SubjectRepository subjectRepo;
    private final MaterialRepository materialRepo;
    private final TestResultRepository testResultRepo;

    public RecommendationService(SubjectRepository subjectRepo,
            MaterialRepository materialRepo,
            TestResultRepository testResultRepo) {
        this.subjectRepo = subjectRepo;
        this.materialRepo = materialRepo;
        this.testResultRepo = testResultRepo;
    }

    public List<RecommendationDto> generateRecommendations(Long userId) {
        List<Subject> subjects = subjectRepo.findByUserId(userId);
        List<TestResult> results = testResultRepo.findByUserIdOrderByCompletedAtDesc(userId);
        List<RecommendationDto> recommendations = new ArrayList<>();

        List<Subject> weakSubjects = subjects.stream()
                .filter(s -> s.getPerformance() != null && s.getPerformance() < 70)
                .sorted(Comparator.comparingInt(Subject::getPerformance))
                .limit(3)
                .collect(Collectors.toList());

        for (Subject subject : weakSubjects) {
            String targetDifficulty = (subject.getPerformance() != null && subject.getPerformance() < 50)
                    ? "beginner"
                    : "intermediate";

            List<Material> materials = materialRepo.findBySubjectAndDifficulty(
                    subject.getName(), targetDifficulty);

            for (Material material : materials) {
                RecommendationDto rec = createRecommendation(material, subject, "high");
                recommendations.add(rec);
            }
        }

        subjects.stream()
                .filter(s -> s.getLastStudied() != null &&
                        java.time.Duration.between(s.getLastStudied(), LocalDateTime.now()).toDays() > 7)
                .forEach(subject -> {
                    materialRepo.findBySubjectAndDifficulty(subject.getName(), "intermediate")
                            .stream().limit(1)
                            .forEach(material -> {
                                RecommendationDto rec = createRecommendation(material, subject, "low");
                                rec.setReason("Тема \"" + subject.getName() + "\" не вивчалася більше тижня");
                                recommendations.add(rec);
                            });
                });

        return recommendations.stream()
                .sorted(Comparator
                        .comparing((RecommendationDto r) -> {
                            switch (r.getPriority()) {
                                case "high":
                                    return 0;
                                case "medium":
                                    return 1;
                                default:
                                    return 2;
                            }
                        })
                        .thenComparing(RecommendationDto::getMatchScore, Comparator.reverseOrder()))
                .collect(Collectors.toList());
    }

    private RecommendationDto createRecommendation(Material material, Subject subject, String priority) {
        RecommendationDto rec = new RecommendationDto();
        rec.setId(material.getId());
        rec.setMaterial(material);
        rec.setPriority(priority);
        rec.setReason("Низька успішність з теми \"" + subject.getName() + "\" (" + subject.getPerformance() + "%)");
        rec.setMatchScore(calculateMatchScore(subject, material));
        return rec;
    }

    private Double calculateMatchScore(Subject subject, Material material) {
        double score = 50.0;

        if (("beginner".equals(material.getDifficulty()) && subject.getPerformance() != null
                && subject.getPerformance() < 50) ||
                ("intermediate".equals(material.getDifficulty()) && subject.getPerformance() != null
                        && subject.getPerformance() >= 50 && subject.getPerformance() < 80)
                ||
                ("advanced".equals(material.getDifficulty()) && subject.getPerformance() != null
                        && subject.getPerformance() >= 80)) {
            score += 30;
        }

        return Math.min(100.0, score);
    }
}