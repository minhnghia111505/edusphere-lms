package com.edusphere.auth.service;

import com.edusphere.auth.dto.request.LoginRequest;
import com.edusphere.auth.dto.request.RefreshTokenRequest;
import com.edusphere.auth.dto.request.RegisterRequest;
import com.edusphere.auth.dto.response.AuthResponse;
import com.edusphere.auth.dto.response.UserResponse;
import com.edusphere.auth.entity.RefreshToken;
import com.edusphere.auth.entity.User;
import com.edusphere.auth.enums.Role;
import com.edusphere.auth.repository.RefreshTokenRepository;
import com.edusphere.auth.repository.UserRepository;
import com.edusphere.exception.BadRequestException;
import com.edusphere.exception.UnauthorizedException;
import com.edusphere.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Auth service — handles registration, login, token refresh.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;

    @Value("${jwt.refresh-token-expiration}")
    private Long refreshTokenExpiration;

    // ===== Register =====

    /**
     * Register a new user account.
     * Default role is STUDENT.
     */
    @Transactional
    public UserResponse register(RegisterRequest request) {
        // Check if email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered: " + request.getEmail());
        }

        // Build and save new user
        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.STUDENT)
                .isActive(true)
                .build();

        User savedUser = userRepository.save(user);
        log.info("New user registered: {}", savedUser.getEmail());

        return UserResponse.fromEntity(savedUser);
    }

    // ===== Login =====

    /**
     * Authenticate user and return JWT tokens.
     */
    @Transactional
    public AuthResponse login(LoginRequest request) {
        try {
            // Authenticate with Spring Security
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );
        } catch (BadCredentialsException e) {
            throw new UnauthorizedException("Invalid email or password");
        }

        // Load user
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        if (!user.isEnabled()) {
            throw new UnauthorizedException("Account is disabled. Please contact support.");
        }

        // Generate tokens
        String accessToken = jwtUtils.generateAccessToken(user);
        String refreshToken = createRefreshToken(user);

        log.info("User logged in: {}", user.getEmail());

        return AuthResponse.of(
                accessToken,
                refreshToken,
                jwtUtils.getAccessTokenExpiration(),
                UserResponse.fromEntity(user)
        );
    }

    // ===== Refresh Token =====

    /**
     * Issue a new access token using a valid refresh token.
     */
    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        // Find refresh token in DB
        RefreshToken refreshToken = refreshTokenRepository
                .findByToken(request.getRefreshToken())
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        // Check expiry
        if (refreshToken.isExpired()) {
            refreshTokenRepository.delete(refreshToken);
            throw new UnauthorizedException("Refresh token has expired. Please login again.");
        }

        // Generate new access token
        User user = refreshToken.getUser();
        String newAccessToken = jwtUtils.generateAccessToken(user);

        log.info("Token refreshed for user: {}", user.getEmail());

        return AuthResponse.of(
                newAccessToken,
                refreshToken.getToken(),   // Return same refresh token
                jwtUtils.getAccessTokenExpiration(),
                UserResponse.fromEntity(user)
        );
    }

    // ===== Logout =====

    /**
     * Revoke all refresh tokens for the user (logout from all devices).
     */
    @Transactional
    public void logout(User user) {
        refreshTokenRepository.deleteByUser(user);
        log.info("User logged out: {}", user.getEmail());
    }

    // ===== Private helpers =====

    private String createRefreshToken(User user) {
        // Delete old refresh tokens for this user
        refreshTokenRepository.deleteByUser(user);

        // Create new refresh token
        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString())
                .expiresAt(LocalDateTime.now().plusSeconds(refreshTokenExpiration / 1000))
                .build();

        refreshTokenRepository.save(refreshToken);
        return refreshToken.getToken();
    }
}
