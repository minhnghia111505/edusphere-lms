package com.edusphere.lesson.controller;

import com.edusphere.auth.entity.User;
import com.edusphere.common.dto.ApiResponse;
import com.edusphere.lesson.dto.request.LessonRequest;
import com.edusphere.lesson.dto.response.LessonResponse;
import com.edusphere.lesson.service.LessonService;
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
import java.util.Map;

/**
 * Lesson REST controller.
 */
@RestController
@RequiredArgsConstructor
@Tag(name = "Lessons", description = "Lesson management & progress tracking")
public class LessonController {

    private final LessonService lessonService;

    // GET /api/courses/{courseId}/lessons
    @GetMapping("/api/courses/{courseId}/lessons")
    @Operation(summary = "List all lessons in a course")
    public ResponseEntity<ApiResponse<List<LessonResponse>>> getLessons(
            @PathVariable Long courseId,
            @AuthenticationPrincipal User currentUser) {

        List<LessonResponse> lessons = lessonService.getLessonsByCourse(courseId, currentUser);
        return ResponseEntity.ok(ApiResponse.success(lessons));
    }

    // GET /api/lessons/{id}
    @GetMapping("/api/lessons/{id}")
    @Operation(summary = "Get lesson detail with progress")
    public ResponseEntity<ApiResponse<LessonResponse>> getLesson(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(ApiResponse.success(lessonService.getLessonById(id, currentUser)));
    }

    // POST /api/courses/{courseId}/lessons
    @PostMapping("/api/courses/{courseId}/lessons")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Create a new lesson in a course")
    public ResponseEntity<ApiResponse<LessonResponse>> createLesson(
            @PathVariable Long courseId,
            @Valid @RequestBody LessonRequest request,
            @AuthenticationPrincipal User currentUser) {

        LessonResponse lesson = lessonService.createLesson(courseId, request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Lesson created successfully", lesson));
    }

    // PUT /api/lessons/{id}
    @PutMapping("/api/lessons/{id}")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Update a lesson")
    public ResponseEntity<ApiResponse<LessonResponse>> updateLesson(
            @PathVariable Long id,
            @Valid @RequestBody LessonRequest request,
            @AuthenticationPrincipal User currentUser) {

        LessonResponse lesson = lessonService.updateLesson(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Lesson updated successfully", lesson));
    }

    // DELETE /api/lessons/{id}
    @DeleteMapping("/api/lessons/{id}")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Delete a lesson")
    public ResponseEntity<ApiResponse<Void>> deleteLesson(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        lessonService.deleteLesson(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Lesson deleted successfully"));
    }

    // POST /api/lessons/{id}/progress
    @PostMapping("/api/lessons/{id}/progress")
    @Operation(summary = "Update lesson progress (watched seconds)")
    public ResponseEntity<ApiResponse<Void>> updateProgress(
            @PathVariable Long id,
            @RequestBody Map<String, Integer> body,
            @AuthenticationPrincipal User currentUser) {

        int watchedSeconds = body.getOrDefault("watchedSeconds", 0);
        lessonService.updateProgress(id, currentUser, watchedSeconds);
        return ResponseEntity.ok(ApiResponse.success("Progress updated"));
    }
}
