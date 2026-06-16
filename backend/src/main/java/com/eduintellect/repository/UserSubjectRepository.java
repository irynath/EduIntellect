package com.eduintellect.repository;

import com.eduintellect.entity.UserSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserSubjectRepository extends JpaRepository<UserSubject, Long> {
    
    List<UserSubject> findByUserId(Long userId);
    Optional<UserSubject> findByUserIdAndSubjectId(Long userId, Long subjectId);
    boolean existsByUserIdAndSubjectId(Long userId, Long subjectId);
}