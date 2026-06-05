package com.edusphere.quiz.controller;

import com.edusphere.auth.entity.User;
import com.edusphere.common.dto.ApiResponse;
import com.edusphere.quiz.dto.request.QuizRequest;
import com.edusphere.quiz.dto.request.QuizSubmitRequest;
import com.edusphere.quiz.dto.response.QuizResultResponse;
import com.edusphere.quiz.entity.Quiz;
import com.edusphere.quiz.entity.QuizAttempt;
import com.edusphere.quiz.service.QuizService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Quiz", description = "Quiz management and attempts")
public class QuizController {

    private final QuizService quizService;

    @GetMapping("/courses/{courseId}/quizzes")
    @Operation(summary = "List quizzes for a course")
    public ResponseEntity<ApiResponse<List<Quiz>>> getQuizzesByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getQuizzesByCourse(courseId)));
    }

    @GetMapping("/quizzes/{id}")
    @Operation(summary = "Get quiz detail")
    public ResponseEntity<ApiResponse<Quiz>> getQuiz(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getQuizById(id)));
    }

    @PostMapping("/courses/{courseId}/quizzes")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Create a quiz for a course")
    public ResponseEntity<ApiResponse<Quiz>> createQuiz(
            @PathVariable Long courseId,
            @Valid @RequestBody QuizRequest request,
            @AuthenticationPrincipal User currentUser) {

        Quiz quiz = quizService.createQuiz(courseId, request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Quiz created successfully", quiz));
    }

    @PostMapping("/quizzes/{id}/attempt")
    @Operation(summary = "Start a quiz attempt")
    public ResponseEntity<ApiResponse<QuizAttempt>> startAttempt(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        QuizAttempt attempt = quizService.startAttempt(id, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Attempt started", attempt));
    }

    @PostMapping("/quizzes/submit")
    @Operation(summary = "Submit a quiz attempt and get results")
    public ResponseEntity<ApiResponse<QuizResultResponse>> submitAttempt(
            @Valid @RequestBody QuizSubmitRequest request,
            @AuthenticationPrincipal User currentUser) {

        QuizResultResponse result = quizService.submitAttempt(request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Quiz submitted successfully", result));
    }

    @GetMapping("/quizzes/{id}/my-attempts")
    @Operation(summary = "Get my attempts for a quiz")
    public ResponseEntity<ApiResponse<List<QuizAttempt>>> getMyAttempts(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(ApiResponse.success(quizService.getMyAttempts(id, currentUser)));
    }
}
