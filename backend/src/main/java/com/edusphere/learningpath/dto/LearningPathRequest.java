package com.edusphere.learningpath.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

/**
 * Request body để tạo hoặc cập nhật một Learning Path.
 */
@Data
public class LearningPathRequest {

    @NotBlank(message = "Tiêu đề lộ trình không được để trống")
    private String title;

    private String description;

    private String thumbnailUrl;

    private Boolean isPublished;

    /** Danh sách course IDs theo thứ tự khi tạo path (tuỳ chọn). */
    private List<Long> courseIds;
}
