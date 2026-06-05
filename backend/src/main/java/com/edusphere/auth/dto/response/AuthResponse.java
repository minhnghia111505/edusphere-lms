package com.edusphere.auth.dto.response;

import lombok.Builder;
import lombok.Getter;

/**
 * Response DTO returned after successful login or token refresh.
 */
@Getter
@Builder
public class AuthResponse {

    private String accessToken;
    private String refreshToken;
    private String tokenType;
    private Long expiresIn;         // access token expiry in ms
    private UserResponse user;

    public static AuthResponse of(String accessToken, String refreshToken,
                                   Long expiresIn, UserResponse user) {
        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(expiresIn)
                .user(user)
                .build();
    }
}
