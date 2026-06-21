package com.edusphere.quiz.dto.response;

import com.edusphere.quiz.entity.Answer;
import com.edusphere.quiz.entity.Question;
import com.edusphere.quiz.entity.Quiz;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Full quiz detail response including questions and answers.
 * Used when a student starts a quiz or a teacher previews it.
 */
@Getter
@Builder
public class QuizDetailResponse {

    private Long id;
    private Long courseId;
    private Long lessonId;
    private String title;
    private String description;
    private Integer timeLimit;
    private Integer passScore;
    private Integer questionCount;
    private LocalDateTime createdAt;
    private List<QuestionDetail> questions;

    // ─── Nested: QuestionDetail ───────────────────────────────────────────────

    @Getter
    @Builder
    public static class QuestionDetail {
        private Long id;
        private String content;
        private String type;          // SINGLE_CHOICE / MULTIPLE_CHOICE
        private Integer points;
        private Integer orderNumber;
        private List<AnswerDetail> answers;

        public static QuestionDetail fromEntity(Question q, List<Answer> answers) {
            return QuestionDetail.builder()
                    .id(q.getId())
                    .content(q.getContent())
                    .type(q.getType() != null ? q.getType().name() : "SINGLE_CHOICE")
                    .points(q.getPoints())
                    .orderNumber(q.getOrderNumber())
                    .answers(answers.stream().map(AnswerDetail::fromEntity).collect(Collectors.toList()))
                    .build();
        }
    }

    // ─── Nested: AnswerDetail ─────────────────────────────────────────────────

    @Getter
    @Builder
    public static class AnswerDetail {
        private Long id;
        private String content;
        private Boolean isCorrect;   // teacher sees this; for student, we could null it

        public static AnswerDetail fromEntity(Answer a) {
            return AnswerDetail.builder()
                    .id(a.getId())
                    .content(a.getContent())
                    .isCorrect(a.getIsCorrect())
                    .build();
        }
    }

    // ─── Factory ─────────────────────────────────────────────────────────────

    public static QuizDetailResponse fromEntity(Quiz quiz, List<QuestionDetail> questions) {
        return QuizDetailResponse.builder()
                .id(quiz.getId())
                .courseId(quiz.getCourse() != null ? quiz.getCourse().getId() : null)
                .lessonId(quiz.getLesson() != null ? quiz.getLesson().getId() : null)
                .title(quiz.getTitle())
                .description(quiz.getDescription())
                .timeLimit(quiz.getTimeLimit())
                .passScore(quiz.getPassScore())
                .questionCount(questions.size())
                .createdAt(quiz.getCreatedAt())
                .questions(questions)
                .build();
    }
}
