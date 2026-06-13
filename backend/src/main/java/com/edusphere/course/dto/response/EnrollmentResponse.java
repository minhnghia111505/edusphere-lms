package com.edusphere.course.dto.response;

import com.edusphere.course.entity.Enrollment;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Response DTO for enrollment — structure matches the frontend TypeScript Enrollment type.
 * The nested CourseInfo mirrors the Course interface on the client side.
 */
@Getter
@Builder
public class EnrollmentResponse {

    private Long id;
    private CourseInfo course;     // Nested object — matches frontend: enrollment.course.title
    private Integer progress;      // 0-100 %
    private LocalDateTime enrolledAt;
    private LocalDateTime completedAt;

    @Getter
    @Builder
    public static class CourseInfo {
        private Long id;
        private String title;
        private String description;
        private String thumbnailUrl;
        private BigDecimal price;
        private String level;
        private String status;
        private String teacherName;
        private String categoryName;
        private Long enrollmentCount;
        private LocalDateTime createdAt;
    }

    public static EnrollmentResponse fromEntity(Enrollment enrollment) {
        var c = enrollment.getCourse();
        return EnrollmentResponse.builder()
                .id(enrollment.getId())
                .course(CourseInfo.builder()
                        .id(c.getId())
                        .title(c.getTitle())
                        .description(c.getDescription())
                        .thumbnailUrl(c.getThumbnailUrl())
                        .price(c.getPrice())
                        .level(c.getLevel().name())
                        .status(c.getStatus().name())
                        .teacherName(c.getTeacher().getFullName())
                        .categoryName(c.getCategory() != null ? c.getCategory().getName() : null)
                        .enrollmentCount(0L)
                        .createdAt(c.getCreatedAt())
                        .build())
                .progress(enrollment.getProgress())
                .enrolledAt(enrollment.getEnrolledAt())
                .completedAt(enrollment.getCompletedAt())
                .build();
    }
}
