package com.edusphere.quiz.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * Request DTO for creating a quiz with questions and answers.
 */
@Getter @Setter
public class QuizRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 200)
    private String title;

    private String description;
    private Integer timeLimit;        // minutes
    private Integer passScore;        // percent (default 70)
    private Long lessonId;            // optional

    @NotNull(message = "Questions are required")
    @Size(min = 1, message = "At least one question is required")
    private List<QuestionRequest> questions;

    @Getter @Setter
    public static class QuestionRequest {
        @NotBlank
        private String content;
        private String type;          // SINGLE_CHOICE / MULTIPLE_CHOICE
        private Integer points;
        private Integer orderNumber;

        @NotNull @Size(min = 2, message = "At least 2 answers required")
        private List<AnswerRequest> answers;
    }

    @Getter @Setter
    public static class AnswerRequest {
        @NotBlank
        private String content;
        private Boolean isCorrect;
    }
}
