package com.edusphere.auth.dto.response;

import com.edusphere.auth.entity.User;
import com.edusphere.auth.enums.Role;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * Response DTO for user profile data.
 * Never exposes sensitive fields like password.
 */
@Getter
@Builder
public class UserResponse {

    private Long id;
    private String fullName;
    private String email;
    private String avatarUrl;
    private Role role;
    private Boolean isActive;
    private LocalDateTime createdAt;

    /**
     * Map User entity to UserResponse DTO.
     */
    public static UserResponse fromEntity(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .avatarUrl(user.getAvatarUrl())
                .role(user.getRole())
                .isActive(user.getIsActive())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
