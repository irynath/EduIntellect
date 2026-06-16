package com.eduintellect.controller;

import com.eduintellect.dto.TestCreateDto;
import com.eduintellect.dto.TestSubmitDto;
import com.eduintellect.entity.*;
import com.eduintellect.repository.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tests")
@CrossOrigin(origins = "http://localhost:3000")
public class TestController {
    
    private final TestRepository testRepository;
    private final TestQuestionRepository questionRepository;
    private final QuestionAnswerRepository answerRepository;
    private final TestResultRepository resultRepository;
    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final MaterialRepository materialRepository;
    
    public TestController(TestRepository testRepository, 
                         TestQuestionRepository questionRepository,
                         QuestionAnswerRepository answerRepository,
                         TestResultRepository resultRepository,
                         UserRepository userRepository,
                         SubjectRepository subjectRepository,
                         MaterialRepository materialRepository) {
        this.testRepository = testRepository;
        this.questionRepository = questionRepository;
        this.answerRepository = answerRepository;
        this.resultRepository = resultRepository;
        this.userRepository = userRepository;
        this.subjectRepository = subjectRepository;
        this.materialRepository = materialRepository;
    }
    
    @GetMapping
    public List<Test> getAll() {
        return testRepository.findAll();
    }
    
    @GetMapping("/{id}")
    public Test getById(@PathVariable Long id) {
        return testRepository.findById(id).orElse(null);
    }
    
    @GetMapping("/material/{materialId}")
    public List<Test> getByMaterial(@PathVariable Long materialId) {
        return testRepository.findByMaterialId(materialId);
    }
    
    @PostMapping
    public ResponseEntity<?> createTest(@Valid @RequestBody TestCreateDto dto) {
        try {
            Material material = materialRepository.findById(dto.getMaterialId()).orElse(null);
            if (material == null) {
                return ResponseEntity.badRequest().body("Матеріал не знайдено");
            }
            
            Test test = new Test();
            test.setTitle(dto.getTitle());
            test.setSubject(dto.getSubject());
            test.setMaterial(material);
            test.setTotalQuestions(dto.getQuestions() != null ? dto.getQuestions().size() : 0);
            test.setPassingScore((int) Math.ceil((dto.getQuestions() != null ? dto.getQuestions().size() : 10) * 0.6));
            
            Test savedTest = testRepository.save(test);
            
            if (dto.getQuestions() != null) {
                for (int i = 0; i < dto.getQuestions().size(); i++) {
                    TestCreateDto.QuestionDto qDto = dto.getQuestions().get(i);
                    
                    TestQuestion question = new TestQuestion();
                    question.setTest(savedTest);
                    question.setQuestionText(qDto.getQuestionText());
                    question.setQuestionOrder(qDto.getQuestionOrder() != null ? qDto.getQuestionOrder() : i + 1);
                    
                    TestQuestion savedQuestion = questionRepository.save(question);
                    
                    if (qDto.getAnswers() != null) {
                        for (int j = 0; j < qDto.getAnswers().size(); j++) {
                            TestCreateDto.AnswerDto aDto = qDto.getAnswers().get(j);
                            
                            QuestionAnswer answer = new QuestionAnswer();
                            answer.setQuestion(savedQuestion);
                            answer.setAnswerText(aDto.getAnswerText());
                            answer.setIsCorrect(aDto.getIsCorrect() != null ? aDto.getIsCorrect() : false);
                            answer.setAnswerOrder(aDto.getAnswerOrder() != null ? aDto.getAnswerOrder() : j + 1);
                            
                            answerRepository.save(answer);
                        }
                    }
                }
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", savedTest.getId());
            response.put("title", savedTest.getTitle());
            response.put("subject", savedTest.getSubject());
            response.put("materialId", savedTest.getMaterial() != null ? savedTest.getMaterial().getId() : null);
            response.put("totalQuestions", savedTest.getTotalQuestions());
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Помилка: " + e.getMessage());
        }
    }
    
@PostMapping("/submit")
@CrossOrigin(origins = "http://localhost:3000")
public ResponseEntity<TestResult> submitResult(@Valid @RequestBody TestSubmitDto dto) {
    try {
        Test test = testRepository.findById(dto.getTestId()).orElse(null);
        User user = userRepository.findById(dto.getUserId()).orElse(null);
        
        if (test == null || user == null) {
            return ResponseEntity.badRequest().build();
        }
        
        TestResult result = new TestResult();
        result.setUser(user);
        result.setTest(test);
        result.setScore(dto.getScore());
        result.setTotalQuestions(test.getTotalQuestions() != null ? test.getTotalQuestions() : 0);
        result.setCompletedAt(LocalDateTime.now());
        
       
        if (test.getSubject() != null) {
            result.setSubjectName(test.getSubject());
        }
        
        boolean passed = dto.getScore() >= (result.getTotalQuestions() * 0.6);
        result.setPassed(passed);
        
        TestResult saved = resultRepository.save(result);
        
       
        String subjectName = test.getSubject();
        if (subjectName != null && !subjectName.isEmpty()) {
            updateSubjectStats(user.getId(), subjectName, dto.getScore(), result.getTotalQuestions());
        }
        
       if (passed && test.getMaterial() != null) {
    Material material = materialRepository.findById(test.getMaterial().getId()).orElse(null);
    if (material != null) {
   
        material.setIsCompleted(true);
        materialRepository.save(material);
    }
}
        
        return ResponseEntity.ok(saved);
    } catch (Exception e) {
        e.printStackTrace();
        return ResponseEntity.status(500).build();
    }
}
    
  

private void updateSubjectStats(Long userId, String subjectName, Integer score, Integer totalQuestions) {
    try {
        if (subjectName == null || subjectName.trim().isEmpty()) return;
        
        List<Subject> subjects = subjectRepository.findByUserId(userId);
        if (subjects == null || subjects.isEmpty()) return;
        
        Subject subject = subjects.stream()
            .filter(s -> s != null && s.getName() != null && 
                        s.getName().trim().equalsIgnoreCase(subjectName.trim()))
            .findFirst()
            .orElse(null);
        
        if (subject == null) return;
        
        
        int currentPercentage = (totalQuestions != null && totalQuestions > 0) 
            ? (int) Math.round((double) score / totalQuestions * 100) 
            : 0;
        
    
        int currentAvg = subject.getAverageScore() != null ? subject.getAverageScore() : 0;
        int completedTests = subject.getCompletedLessons() != null ? subject.getCompletedLessons() : 1;
        
       
        int newAverage = ((currentAvg * (completedTests - 1)) + currentPercentage) / completedTests;
        subject.setAverageScore(newAverage);
        
        
        subject.setPerformance(currentPercentage);
        
      
        int currentLessons = subject.getCompletedLessons() != null ? subject.getCompletedLessons() : 0;
        int totalLessons = subject.getTotalLessons() != null ? subject.getTotalLessons() : 10;
        if (currentLessons < totalLessons) {
            subject.setCompletedLessons(currentLessons + 1);
        }
        
        subjectRepository.save(subject);
        
    } catch (Exception e) {
        System.err.println("Error updating subject stats: " + e.getMessage());
    }
}
}