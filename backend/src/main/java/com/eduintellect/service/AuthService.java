package com.eduintellect.service;

import com.eduintellect.dto.*;
import com.eduintellect.entity.User;
import com.eduintellect.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class AuthService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    
    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }
    
    public AuthResponse login(AuthRequest request) {
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());
        
        if (userOpt.isEmpty()) {
            return new AuthResponse(null, null, null, null, "Користувача не знайдено", false);
        }
        
        User user = userOpt.get();
        
        if (passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            return new AuthResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole().name(),
                "Вхід успішний",
                true
            );
        }
        
        return new AuthResponse(null, null, null, null, "Невірний пароль", false);
    }
    
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            return new AuthResponse(null, null, null, null, "Користувач вже існує", false);
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            return new AuthResponse(null, null, null, null, "Email вже зареєстровано", false);
        }
        
        User newUser = new User();
        newUser.setUsername(request.getUsername());
        newUser.setEmail(request.getEmail());
        newUser.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        newUser.setRole(User.Role.STUDENT);
        
        userRepository.save(newUser);
        
        return new AuthResponse(
            newUser.getId(),
            newUser.getUsername(),
            newUser.getEmail(),
            newUser.getRole().name(),
            "Реєстрація успішна",
            true
        );
    }
    public boolean isAdmin(Long userId) {
    return userRepository.findById(userId)
        .map(user -> user.getRole() == User.Role.ADMIN)
        .orElse(false);
}
    public Optional<User> getUserById(Long userId) {
        return userRepository.findById(userId);
    }
}