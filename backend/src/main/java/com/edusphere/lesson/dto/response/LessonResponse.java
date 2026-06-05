package com.edusphere.lesson.dto.response;

import com.edusphere.lesson.entity.Lesson;
import com.edusphere.lesson.enums.ContentType;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * Response DTO for lesson data.
 */
@Getter
@Builder
public class LessonResponse {

    private Long id;
    private Long courseId;
    private String title;
    private String description;
    private ContentType contentType;
    private String videoUrl;
    private String pdfUrl;
    private String textContent;
    private Integer duration;
    private Integer orderNumber;
    private Boolean isFree;
    private Boolean isCompleted;      // for current student
    private Integer watchedSeconds;
    private LocalDateTime createdAt;

    public static LessonResponse fromEntity(Lesson lesson, Boolean isCompleted, Integer watchedSeconds) {
        return LessonResponse.builder()
                .id(lesson.getId())
                .courseId(lesson.getCourse().getId())
                .title(lesson.getTitle())
                .description(lesson.getDescription())
                .contentType(lesson.getContentType())
                .videoUrl(lesson.getVideoUrl())
                .pdfUrl(lesson.getPdfUrl())
                .textContent(lesson.getTextContent())
                .duration(lesson.getDuration())
                .orderNumber(lesson.getOrderNumber())
                .isFree(lesson.getIsFree())
                .isCompleted(isCompleted != null ? isCompleted : false)
                .watchedSeconds(watchedSeconds != null ? watchedSeconds : 0)
                .createdAt(lesson.getCreatedAt())
                .build();
    }
}
