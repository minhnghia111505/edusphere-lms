package com.edusphere.quiz.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * Request DTO for submitting a quiz attempt.
 */
@Getter @Setter
public class QuizSubmitRequest {

    @NotNull
    private Long attemptId;

    @NotNull
    private List<AnswerSubmit> answers;

    @Getter @Setter
    public static class AnswerSubmit {
        private Long questionId;
        private List<Long> selectedAnswerIds;   // supports multiple choice
    }
}
