package com.edusphere.course.dto.response;

import com.edusphere.course.entity.Course;
import com.edusphere.course.enums.CourseLevel;
import com.edusphere.course.enums.CourseStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Response DTO for course list items (lightweight).
 */
@Getter
@Builder
public class CourseResponse {

    private Long id;
    private String title;
    private String description;
    private String thumbnailUrl;
    private BigDecimal price;
    private CourseLevel level;
    private CourseStatus status;
    private Long teacherId;
    private String teacherName;
    private Long categoryId;
    private String categoryName;
    private Long enrollmentCount;
    private LocalDateTime createdAt;

    public static CourseResponse fromEntity(Course course, Long enrollmentCount) {
        return CourseResponse.builder()
                .id(course.getId())
                .title(course.getTitle())
                .description(course.getDescription())
                .thumbnailUrl(course.getThumbnailUrl())
                .price(course.getPrice())
                .level(course.getLevel())
                .status(course.getStatus())
                .teacherId(course.getTeacher().getId())
                .teacherName(course.getTeacher().getFullName())
                .categoryId(course.getCategory() != null ? course.getCategory().getId() : null)
                .categoryName(course.getCategory() != null ? course.getCategory().getName() : null)
                .enrollmentCount(enrollmentCount)
                .createdAt(course.getCreatedAt())
                .build();
    }
}
