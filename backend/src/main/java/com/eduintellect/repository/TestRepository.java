package com.eduintellect.repository;

import com.eduintellect.entity.Test;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TestRepository extends JpaRepository<Test, Long> {
    
    List<Test> findBySubject(String subject);
    
    List<Test> findByMaterialId(Long materialId);
}