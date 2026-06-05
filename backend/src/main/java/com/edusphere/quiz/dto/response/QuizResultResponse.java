package com.edusphere.quiz.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Response DTO for quiz result after submission.
 */
@Getter @Builder
public class QuizResultResponse {

    private Long attemptId;
    private Long quizId;
    private String quizTitle;
    private BigDecimal score;
    private Boolean passed;
    private Integer passScore;
    private Integer totalQuestions;
    private Integer correctAnswers;
    private LocalDateTime submittedAt;
    private List<QuestionResultDetail> questionResults;

    @Getter @Builder
    public static class QuestionResultDetail {
        private Long questionId;
        private String questionContent;
        private Boolean isCorrect;
        private List<Long> correctAnswerIds;
        private List<Long> selectedAnswerIds;
    }
}
