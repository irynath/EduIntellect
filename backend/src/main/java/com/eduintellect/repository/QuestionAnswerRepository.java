package com.eduintellect.repository;

import com.eduintellect.entity.QuestionAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuestionAnswerRepository extends JpaRepository<QuestionAnswer, Long> {
    List<QuestionAnswer> findByQuestionIdOrderByAnswerOrder(Long questionId);
}