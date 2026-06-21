package com.edusphere.quiz.controller;

import com.edusphere.auth.entity.User;
import com.edusphere.common.dto.ApiResponse;
import com.edusphere.quiz.dto.request.QuizRequest;
import com.edusphere.quiz.dto.request.QuizSubmitRequest;
import com.edusphere.quiz.dto.response.QuizAttemptResponse;
import com.edusphere.quiz.dto.response.QuizDetailResponse;
import com.edusphere.quiz.dto.response.QuizResponse;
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
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Quiz", description = "Quiz management and attempts")
public class QuizController {

    private final QuizService quizService;

    // ===== GET /api/courses/{courseId}/quizzes =====
    @GetMapping("/courses/{courseId}/quizzes")
    @Operation(summary = "List quizzes for a course (with question count)")
    public ResponseEntity<ApiResponse<List<QuizResponse>>> getQuizzesByCourse(
            @PathVariable Long courseId) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getQuizzesByCourse(courseId)));
    }

    // ===== GET /api/quizzes/{id} — summary only =====
    @GetMapping("/quizzes/{id}")
    @Operation(summary = "Get quiz summary (no questions)")
    public ResponseEntity<ApiResponse<QuizResponse>> getQuiz(@PathVariable Long id) {
        Quiz quiz = quizService.getQuizById(id);
        int count = quizService.getQuizDetail(id).getQuestions().size();
        return ResponseEntity.ok(ApiResponse.success(QuizResponse.fromEntity(quiz, count)));
    }

    // ===== GET /api/quizzes/{id}/detail — full with questions + answers =====
    @GetMapping("/quizzes/{id}/detail")
    @Operation(summary = "Get quiz detail with all questions and answers")
    public ResponseEntity<ApiResponse<QuizDetailResponse>> getQuizDetail(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getQuizDetail(id)));
    }

    // ===== POST /api/courses/{courseId}/quizzes =====
    @PostMapping("/courses/{courseId}/quizzes")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Create a quiz for a course")
    public ResponseEntity<ApiResponse<QuizResponse>> createQuiz(
            @PathVariable Long courseId,
            @Valid @RequestBody QuizRequest request,
            @AuthenticationPrincipal User currentUser) {

        Quiz quiz = quizService.createQuiz(courseId, request, currentUser);
        int count = request.getQuestions() != null ? request.getQuestions().size() : 0;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Quiz đã được tạo thành công", QuizResponse.fromEntity(quiz, count)));
    }

    // ===== PUT /api/quizzes/{id} =====
    @PutMapping("/quizzes/{id}")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Update quiz and replace all questions")
    public ResponseEntity<ApiResponse<QuizResponse>> updateQuiz(
            @PathVariable Long id,
            @Valid @RequestBody QuizRequest request,
            @AuthenticationPrincipal User currentUser) {

        Quiz quiz = quizService.updateQuiz(id, request, currentUser);
        int count = request.getQuestions() != null ? request.getQuestions().size() : 0;
        return ResponseEntity.ok(ApiResponse.success("Quiz đã được cập nhật", QuizResponse.fromEntity(quiz, count)));
    }

    // ===== DELETE /api/quizzes/{id} =====
    @DeleteMapping("/quizzes/{id}")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Delete a quiz and all its questions/attempts")
    public ResponseEntity<ApiResponse<Void>> deleteQuiz(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        quizService.deleteQuiz(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Đã xóa quiz"));
    }

    // ===== POST /api/quizzes/{id}/attempt =====
    @PostMapping("/quizzes/{id}/attempt")
    @Operation(summary = "Start a quiz attempt")
    public ResponseEntity<ApiResponse<QuizAttemptResponse>> startAttempt(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        QuizAttempt attempt = quizService.startAttempt(id, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Bắt đầu làm bài", QuizAttemptResponse.fromEntity(attempt)));
    }

    // ===== POST /api/quizzes/submit =====
    @PostMapping("/quizzes/submit")
    @Operation(summary = "Submit a quiz attempt and get results")
    public ResponseEntity<ApiResponse<QuizResultResponse>> submitAttempt(
            @Valid @RequestBody QuizSubmitRequest request,
            @AuthenticationPrincipal User currentUser) {

        QuizResultResponse result = quizService.submitAttempt(request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Nộp bài thành công", result));
    }

    // ===== GET /api/quizzes/{id}/my-attempts =====
    @GetMapping("/quizzes/{id}/my-attempts")
    @Operation(summary = "Get my attempts for a quiz")
    public ResponseEntity<ApiResponse<List<QuizAttemptResponse>>> getMyAttempts(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        List<QuizAttemptResponse> attempts = quizService.getMyAttempts(id, currentUser)
                .stream().map(QuizAttemptResponse::fromEntity).collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(attempts));
    }

    // ===== GET quizById helper used internally =====
    private Quiz getById(Long id) {
        return quizService.getQuizById(id);
    }
}
