package com.eduintellect.controller;

import com.eduintellect.dto.UserProgressDto;
import com.eduintellect.entity.User;
import com.eduintellect.service.UserService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {
    
    private final UserService userService;
    
    public UserController(UserService userService) {
        this.userService = userService;
    }
    
    @GetMapping("/{id}")
    public User getProfile(@PathVariable Long id) {
        return userService.findById(id); 
    }
    
    @GetMapping("/{id}/progress")
    public UserProgressDto getProgress(@PathVariable Long id) {
        return userService.getProgress(id);
    }
}