package com.edusphere.lesson.dto.request;

import com.edusphere.lesson.enums.ContentType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * Request DTO for creating or updating a lesson.
 */
@Getter
@Setter
public class LessonRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 200, message = "Title must be between 3 and 200 characters")
    private String title;

    @Size(max = 2000)
    private String description;

    @NotNull(message = "Content type is required")
    private ContentType contentType;

    private String videoUrl;

    private String pdfUrl;

    private String textContent;

    @Min(value = 0, message = "Duration cannot be negative")
    private Integer duration;        // in seconds

    @Min(value = 0)
    private Integer orderNumber;

    private Boolean isFree;
}
