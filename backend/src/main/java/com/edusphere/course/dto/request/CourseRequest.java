package com.edusphere.course.dto.request;

import com.edusphere.course.enums.CourseLevel;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Request DTO for creating or updating a course.
 */
@Getter
@Setter
public class CourseRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 200, message = "Title must be between 5 and 200 characters")
    private String title;

    @Size(max = 5000, message = "Description too long")
    private String description;

    @DecimalMin(value = "0.0", message = "Price cannot be negative")
    @Digits(integer = 8, fraction = 2, message = "Invalid price format")
    private BigDecimal price;

    private CourseLevel level;

    private Long categoryId;

    private String thumbnailUrl;
}
