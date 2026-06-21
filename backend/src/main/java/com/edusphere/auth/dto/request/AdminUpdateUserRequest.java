package com.edusphere.auth.dto.request;

import com.edusphere.auth.enums.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Request DTO for admin updating an existing user.
 */
@Getter
@Setter
public class AdminUpdateUserRequest {

    @NotBlank(message = "Full name is required")
    @Size(max = 100)
    private String fullName;

    @NotNull(message = "Role is required")
    private Role role;

    @NotNull(message = "isActive is required")
    private Boolean isActive;
}
