package com.edusphere.quiz.dto.response;

import com.edusphere.quiz.entity.QuizAttempt;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Safe response DTO for QuizAttempt — avoids lazy-load serialization errors.
 */
@Getter
@Builder
public class QuizAttemptResponse {

    private Long id;
    private Long quizId;
    private String quizTitle;
    private Long userId;
    private BigDecimal score;
    private Boolean passed;
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;

    public static QuizAttemptResponse fromEntity(QuizAttempt attempt) {
        return QuizAttemptResponse.builder()
                .id(attempt.getId())
                .quizId(attempt.getQuiz() != null ? attempt.getQuiz().getId() : null)
                .quizTitle(attempt.getQuiz() != null ? attempt.getQuiz().getTitle() : null)
                .userId(attempt.getUser() != null ? attempt.getUser().getId() : null)
                .score(attempt.getScore())
                .passed(attempt.getPassed())
                .startedAt(attempt.getStartedAt())
                .submittedAt(attempt.getSubmittedAt())
                .build();
    }
}
