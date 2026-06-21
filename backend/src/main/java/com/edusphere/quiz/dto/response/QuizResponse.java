package com.edusphere.quiz.dto.response;

import com.edusphere.quiz.entity.Quiz;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * Safe response DTO for Quiz — avoids lazy-load serialization errors.
 */
@Getter
@Builder
public class QuizResponse {

    private Long id;
    private Long courseId;
    private Long lessonId;
    private String title;
    private String description;
    private Integer timeLimit;
    private Integer passScore;
    private Integer questionCount;
    private LocalDateTime createdAt;

    public static QuizResponse fromEntity(Quiz quiz, int questionCount) {
        return QuizResponse.builder()
                .id(quiz.getId())
                .courseId(quiz.getCourse() != null ? quiz.getCourse().getId() : null)
                .lessonId(quiz.getLesson() != null ? quiz.getLesson().getId() : null)
                .title(quiz.getTitle())
                .description(quiz.getDescription())
                .timeLimit(quiz.getTimeLimit())
                .passScore(quiz.getPassScore())
                .questionCount(questionCount)
                .createdAt(quiz.getCreatedAt())
                .build();
    }

    /** Backward-compatible overload when question count is not known */
    public static QuizResponse fromEntity(Quiz quiz) {
        return fromEntity(quiz, 0);
    }
}
