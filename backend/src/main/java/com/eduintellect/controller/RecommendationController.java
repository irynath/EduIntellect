package com.eduintellect.controller;

import com.eduintellect.dto.RecommendationDto;
import com.eduintellect.service.RecommendationService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/recommendations")
@CrossOrigin(origins = "http://localhost:3000")
public class RecommendationController {
    
    private final RecommendationService service;
    
    public RecommendationController(RecommendationService service) {
        this.service = service;
    }
    
    @GetMapping("/user/{userId}")
    public List<RecommendationDto> getForUser(@PathVariable Long userId) {
        return service.generateRecommendations(userId);
    }
}