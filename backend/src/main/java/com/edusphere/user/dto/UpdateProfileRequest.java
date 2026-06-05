package com.edusphere.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class UpdateProfileRequest {
    @NotBlank
    @Size(min = 2, max = 100)
    private String fullName;

    @Size(max = 300)
    private String bio;

    private String avatarUrl;
}
