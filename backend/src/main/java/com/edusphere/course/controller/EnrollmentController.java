package com.edusphere.course.controller;

import com.edusphere.auth.entity.User;
import com.edusphere.common.dto.ApiResponse;
import com.edusphere.common.dto.PageResponse;
import com.edusphere.course.dto.response.EnrollmentResponse;
import com.edusphere.course.entity.Enrollment;
import com.edusphere.course.repository.EnrollmentRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Enrollment REST controller.
 * Provides endpoints for students to view their enrolled courses and track progress.
 */
@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
@Tag(name = "Enrollments", description = "Enrollment management endpoints")
public class EnrollmentController {

    private final EnrollmentRepository enrollmentRepository;

    // ===== GET /api/enrollments/my — List my enrolled courses =====
    @GetMapping("/my")
    @Operation(summary = "Get all courses the current student is enrolled in (paginated)")
    public ResponseEntity<ApiResponse<PageResponse<EnrollmentResponse>>> getMyEnrollments(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "12") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("enrolledAt").descending());
        Page<Enrollment> enrollmentPage = enrollmentRepository.findByUserId(currentUser.getId(), pageable);

        Page<EnrollmentResponse> responsePage = enrollmentPage.map(EnrollmentResponse::fromEntity);
        return ResponseEntity.ok(ApiResponse.success(PageResponse.from(responsePage)));
    }

    // ===== GET /api/enrollments/{courseId}/status — Check if enrolled in a specific course =====
    @GetMapping("/{courseId}/status")
    @Operation(summary = "Check if the current user is enrolled in a specific course")
    public ResponseEntity<ApiResponse<Boolean>> checkEnrollmentStatus(
            @PathVariable Long courseId,
            @AuthenticationPrincipal User currentUser) {

        boolean enrolled = enrollmentRepository.existsByUserIdAndCourseId(currentUser.getId(), courseId);
        return ResponseEntity.ok(ApiResponse.success(enrolled));
    }

    // ===== GET /api/enrollments/{courseId} — Get enrollment detail for a course =====
    @GetMapping("/{courseId}")
    @Operation(summary = "Get enrollment detail for a specific course")
    public ResponseEntity<ApiResponse<EnrollmentResponse>> getEnrollmentDetail(
            @PathVariable Long courseId,
            @AuthenticationPrincipal User currentUser) {

        Enrollment enrollment = enrollmentRepository
                .findByUserIdAndCourseId(currentUser.getId(), courseId)
                .orElse(null);

        if (enrollment == null) {
            EnrollmentResponse nullResponse = null;
            return ResponseEntity.ok(ApiResponse.success(nullResponse));
        }

        return ResponseEntity.ok(ApiResponse.success(EnrollmentResponse.fromEntity(enrollment)));
    }
}
