package com.edusphere.learningpath.controller;

import com.edusphere.auth.entity.User;
import com.edusphere.common.dto.ApiResponse;
import com.edusphere.learningpath.dto.LearningPathRequest;
import com.edusphere.learningpath.dto.LearningPathResponse;
import com.edusphere.learningpath.service.LearningPathService;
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
 * Learning Path REST Controller.
 */
@RestController
@RequestMapping("/api/learning-paths")
@RequiredArgsConstructor
@Tag(name = "Learning Paths", description = "Quản lý lộ trình học tập")
public class LearningPathController {

    private final LearningPathService pathService;

    // ─── Public / Student ────────────────────────────────────────────────────

    @GetMapping
    @Operation(summary = "Danh sách lộ trình đã publish (kèm progress nếu đã đăng nhập)")
    public ResponseEntity<ApiResponse<List<LearningPathResponse>>> getAllPublished(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(pathService.getAllPublished(currentUser)));
    }

    @GetMapping("/my")
    @Operation(summary = "Lộ trình đang học của student")
    public ResponseEntity<ApiResponse<List<LearningPathResponse>>> getMyPaths(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(pathService.getMyEnrolledPaths(currentUser)));
    }

    @GetMapping("/manage")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Lộ trình do Teacher/Admin tạo ra (trang quản lý)")
    public ResponseEntity<ApiResponse<List<LearningPathResponse>>> getManagePaths(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(pathService.getMyCreatedPaths(currentUser)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Chi tiết một lộ trình")
    public ResponseEntity<ApiResponse<LearningPathResponse>> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(pathService.getById(id, currentUser)));
    }

    // ─── Teacher / Admin ─────────────────────────────────────────────────────

    @PostMapping
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Tạo lộ trình mới")
    public ResponseEntity<ApiResponse<LearningPathResponse>> create(
            @Valid @RequestBody LearningPathRequest request,
            @AuthenticationPrincipal User currentUser) {
        LearningPathResponse res = pathService.create(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Tạo lộ trình thành công", res));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Cập nhật lộ trình")
    public ResponseEntity<ApiResponse<LearningPathResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody LearningPathRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thành công", pathService.update(id, request, currentUser)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Xóa lộ trình")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        pathService.delete(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Xóa lộ trình thành công"));
    }

    @PostMapping("/{id}/courses")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Thêm khóa học vào lộ trình")
    public ResponseEntity<ApiResponse<LearningPathResponse>> addCourse(
            @PathVariable Long id,
            @RequestBody Map<String, Long> body,
            @AuthenticationPrincipal User currentUser) {
        Long courseId = body.get("courseId");
        return ResponseEntity.ok(ApiResponse.success(pathService.addCourse(id, courseId, currentUser)));
    }

    @DeleteMapping("/{id}/courses/{courseId}")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Xóa khóa học khỏi lộ trình")
    public ResponseEntity<ApiResponse<LearningPathResponse>> removeCourse(
            @PathVariable Long id,
            @PathVariable Long courseId,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(pathService.removeCourse(id, courseId, currentUser)));
    }

    @PutMapping("/{id}/courses/reorder")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Sắp xếp lại thứ tự khóa học trong lộ trình")
    public ResponseEntity<ApiResponse<LearningPathResponse>> reorder(
            @PathVariable Long id,
            @RequestBody Map<String, List<Long>> body,
            @AuthenticationPrincipal User currentUser) {
        List<Long> orderedIds = body.get("courseIds");
        return ResponseEntity.ok(ApiResponse.success(pathService.reorderCourses(id, orderedIds, currentUser)));
    }

    // ─── Student: Ghi danh ───────────────────────────────────────────────────

    @PostMapping("/{id}/enroll")
    @Operation(summary = "Ghi danh vào toàn bộ lộ trình (1 click)")
    public ResponseEntity<ApiResponse<Void>> enroll(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        pathService.enrollPath(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Đăng ký lộ trình thành công! Tất cả khóa học đã được thêm vào danh sách học của bạn."));
    }
}
