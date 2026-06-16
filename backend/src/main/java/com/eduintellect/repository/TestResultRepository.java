package com.eduintellect.repository;

import com.eduintellect.entity.TestResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TestResultRepository extends JpaRepository<TestResult, Long> {
    List<TestResult> findByUserIdOrderByCompletedAtDesc(Long userId);
    List<TestResult> findByUserIdAndTestSubject(Long userId, String subject);
}