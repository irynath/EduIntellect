package com.eduintellect.dto;

import java.util.List;

public class TestCreateDto {
    private String title;
    private String subject;
    private Long materialId;
    private List<QuestionDto> questions;
    
    // GETTERS/SETTERS
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public Long getMaterialId() { return materialId; }
    public void setMaterialId(Long materialId) { this.materialId = materialId; }
    public List<QuestionDto> getQuestions() { return questions; }
    public void setQuestions(List<QuestionDto> questions) { this.questions = questions; }
    
    public static class QuestionDto {
        private String questionText;
        private Integer questionOrder;
        private List<AnswerDto> answers;
        
        // GETTERS/SETTERS
        public String getQuestionText() { return questionText; }
        public void setQuestionText(String questionText) { this.questionText = questionText; }
        public Integer getQuestionOrder() { return questionOrder; }
        public void setQuestionOrder(Integer questionOrder) { this.questionOrder = questionOrder; }
        public List<AnswerDto> getAnswers() { return answers; }
        public void setAnswers(List<AnswerDto> answers) { this.answers = answers; }
    }
    
    public static class AnswerDto {
        private String answerText;
        private Boolean isCorrect;
        private Integer answerOrder;
        
        // GETTERS/SETTERS
        public String getAnswerText() { return answerText; }
        public void setAnswerText(String answerText) { this.answerText = answerText; }
        public Boolean getIsCorrect() { return isCorrect; }
        public void setIsCorrect(Boolean isCorrect) { this.isCorrect = isCorrect; }
        public Integer getAnswerOrder() { return answerOrder; }
        public void setAnswerOrder(Integer answerOrder) { this.answerOrder = answerOrder; }
    }
}