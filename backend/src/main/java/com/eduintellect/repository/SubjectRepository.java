package com.eduintellect.repository;

import com.eduintellect.entity.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface SubjectRepository extends JpaRepository<Subject, Long> {
    
    List<Subject> findByCategory(String category);
    
   
    @Query("SELECT us.subject FROM UserSubject us WHERE us.user.id = :userId")
    List<Subject> findByUserId(@Param("userId") Long userId);
    

    @Query("SELECT us.subject FROM UserSubject us WHERE us.user.id = :userId AND us.subject.category = :category")
    List<Subject> findByUserIdAndCategory(@Param("userId") Long userId, @Param("category") String category);
}