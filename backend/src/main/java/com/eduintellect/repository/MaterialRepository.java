package com.eduintellect.repository;

import com.eduintellect.entity.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface MaterialRepository extends JpaRepository<Material, Long> {
    
    @Query("SELECT m FROM Material m LEFT JOIN FETCH m.tags")
    List<Material> findAllWithTags();
    
    List<Material> findBySubject(String subject);
    List<Material> findByDifficulty(String difficulty);
    List<Material> findByType(String type);
    
   
    List<Material> findBySubjectAndDifficulty(String subject, String difficulty);
}