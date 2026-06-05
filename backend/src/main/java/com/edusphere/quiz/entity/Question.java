package com.edusphere.quiz.entity;

import com.edusphere.quiz.enums.QuestionType;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "questions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Question {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "quiz_id", nullable = false)
    private Quiz quiz;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private QuestionType type = QuestionType.SINGLE_CHOICE;

    @Column(name = "order_number", nullable = false)
    @Builder.Default
    private Integer orderNumber = 0;

    @Column(nullable = false)
    @Builder.Default
    private Integer points = 1;
}
