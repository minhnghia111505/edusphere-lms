package com.edusphere.learningpath.dto;

import com.edusphere.learningpath.entity.LearningPath;
import com.edusphere.learningpath.entity.LearningPathCourse;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Response DTO cho Learning Path — trả về cho client.
 */
@Data
@Builder
public class LearningPathResponse {

    private Long id;
    private String title;
    private String description;
    private String thumbnailUrl;
    private Boolean isPublished;
    private Long creatorId;
    private String creatorName;
    private int totalCourses;
    private LocalDateTime createdAt;

    /** Progress của student đang xem (0–100). Null nếu chưa enroll. */
    private Integer progressPercent;

    /** Số khóa đã hoàn thành (của student). */
    private Integer completedCourses;

    /** Danh sách khóa học trong path (kèm trạng thái hoàn thành). */
    private List<PathCourseItem> courses;

    // ─── Nested DTO ───────────────────────────────────────────────────────────

    @Data
    @Builder
    public static class PathCourseItem {
        private Long courseId;
        private String courseTitle;
        private String courseThumbnailUrl;
        private String teacherName;
        private int orderNumber;
        private boolean isEnrolled;
        private boolean isCompleted;
        private int progressPercent;
    }

    // ─── Factory ──────────────────────────────────────────────────────────────

    /**
     * Chuyển Entity → DTO (không có thông tin progress của student).
     */
    public static LearningPathResponse fromEntity(LearningPath path) {
        List<PathCourseItem> courseItems = path.getCourses().stream()
                .map(lpc -> PathCourseItem.builder()
                        .courseId(lpc.getCourse().getId())
                        .courseTitle(lpc.getCourse().getTitle())
                        .courseThumbnailUrl(lpc.getCourse().getThumbnailUrl())
                        .teacherName(lpc.getCourse().getTeacher().getFullName())
                        .orderNumber(lpc.getOrderNumber())
                        .isEnrolled(false)
                        .isCompleted(false)
                        .progressPercent(0)
                        .build())
                .toList();

        return LearningPathResponse.builder()
                .id(path.getId())
                .title(path.getTitle())
                .description(path.getDescription())
                .thumbnailUrl(path.getThumbnailUrl())
                .isPublished(path.getIsPublished())
                .creatorId(path.getCreator().getId())
                .creatorName(path.getCreator().getFullName())
                .totalCourses(courseItems.size())
                .createdAt(path.getCreatedAt())
                .progressPercent(null)
                .completedCourses(null)
                .courses(courseItems)
                .build();
    }
}
