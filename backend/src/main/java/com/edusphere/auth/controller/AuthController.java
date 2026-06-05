package com.edusphere.auth.controller;

import com.edusphere.auth.dto.request.LoginRequest;
import com.edusphere.auth.dto.request.RefreshTokenRequest;
import com.edusphere.auth.dto.request.RegisterRequest;
import com.edusphere.auth.dto.response.AuthResponse;
import com.edusphere.auth.dto.response.UserResponse;
import com.edusphere.auth.entity.User;
import com.edusphere.auth.service.AuthService;
import com.edusphere.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Authentication REST controller.
 * Handles register, login, token refresh, and logout.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Auth endpoints — register, login, token management")
public class AuthController {

    private final AuthService authService;

    // ===== POST /api/auth/register =====
    @PostMapping("/register")
    @Operation(summary = "Register a new user account")
    public ResponseEntity<ApiResponse<UserResponse>> register(
            @Valid @RequestBody RegisterRequest request) {

        UserResponse user = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Registration successful", user));
    }

    // ===== POST /api/auth/login =====
    @PostMapping("/login")
    @Operation(summary = "Login and receive JWT tokens")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse authResponse = authService.login(request);
        return ResponseEntity.ok(ApiResponse.success("Login successful", authResponse));
    }

    // ===== POST /api/auth/refresh-token =====
    @PostMapping("/refresh-token")
    @Operation(summary = "Refresh access token using a valid refresh token")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(
            @Valid @RequestBody RefreshTokenRequest request) {

        AuthResponse authResponse = authService.refreshToken(request);
        return ResponseEntity.ok(ApiResponse.success("Token refreshed successfully", authResponse));
    }

    // ===== POST /api/auth/logout =====
    @PostMapping("/logout")
    @Operation(summary = "Logout — revoke all refresh tokens")
    public ResponseEntity<ApiResponse<Void>> logout(
            @AuthenticationPrincipal User currentUser) {

        authService.logout(currentUser);
        return ResponseEntity.ok(ApiResponse.success("Logged out successfully"));
    }

    // ===== GET /api/auth/me =====
    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user profile")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(
                ApiResponse.success(UserResponse.fromEntity(currentUser))
        );
    }
}
