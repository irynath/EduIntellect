package com.eduintellect.dto;

public class AuthResponse {
    private Long userId;
    private String username;
    private String email;
    private String role;
    private String message;
    private boolean success;
    
    public AuthResponse() {}
    
    public AuthResponse(Long userId, String username, String email, String role, String message, boolean success) {
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.role = role;
        this.message = message;
        this.success = success;
    }
    
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
}