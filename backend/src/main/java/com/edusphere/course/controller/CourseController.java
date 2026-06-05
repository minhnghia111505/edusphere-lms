package com.edusphere.course.controller;

import com.edusphere.auth.entity.User;
import com.edusphere.common.dto.ApiResponse;
import com.edusphere.common.dto.PageResponse;
import com.edusphere.course.dto.request.CourseRequest;
import com.edusphere.course.dto.response.CourseResponse;
import com.edusphere.course.entity.Category;
import com.edusphere.course.service.CourseService;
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

/**
 * Course REST controller.
 */
@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
@Tag(name = "Courses", description = "Course management endpoints")
public class CourseController {

    private final CourseService courseService;

    // GET /api/courses — Public: list published courses with search & pagination
    @GetMapping
    @Operation(summary = "List published courses (paginated, searchable)")
    public ResponseEntity<ApiResponse<PageResponse<CourseResponse>>> getCourses(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        PageResponse<CourseResponse> courses =
                courseService.getPublishedCourses(keyword, categoryId, page, size);
        return ResponseEntity.ok(ApiResponse.success(courses));
    }

    // GET /api/courses/my — Teacher: get my courses
    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Get courses created by the current teacher")
    public ResponseEntity<ApiResponse<PageResponse<CourseResponse>>> getMyCourses(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        PageResponse<CourseResponse> courses =
                courseService.getTeacherCourses(currentUser.getId(), page, size);
        return ResponseEntity.ok(ApiResponse.success(courses));
    }

    // GET /api/courses/{id}
    @GetMapping("/{id}")
    @Operation(summary = "Get course detail by ID")
    public ResponseEntity<ApiResponse<CourseResponse>> getCourse(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(courseService.getCourseById(id)));
    }

    // POST /api/courses — Teacher/Admin: create
    @PostMapping
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Create a new course")
    public ResponseEntity<ApiResponse<CourseResponse>> createCourse(
            @Valid @RequestBody CourseRequest request,
            @AuthenticationPrincipal User currentUser) {

        CourseResponse course = courseService.createCourse(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Course created successfully", course));
    }

    // PUT /api/courses/{id} — Teacher/Admin: update
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Update a course")
    public ResponseEntity<ApiResponse<CourseResponse>> updateCourse(
            @PathVariable Long id,
            @Valid @RequestBody CourseRequest request,
            @AuthenticationPrincipal User currentUser) {

        CourseResponse course = courseService.updateCourse(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Course updated successfully", course));
    }

    // DELETE /api/courses/{id}
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Delete a course")
    public ResponseEntity<ApiResponse<Void>> deleteCourse(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        courseService.deleteCourse(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Course deleted successfully"));
    }

    // POST /api/courses/{id}/publish
    @PostMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Publish a draft course")
    public ResponseEntity<ApiResponse<CourseResponse>> publishCourse(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        CourseResponse course = courseService.publishCourse(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Course published successfully", course));
    }

    // POST /api/courses/{id}/enroll
    @PostMapping("/{id}/enroll")
    @Operation(summary = "Enroll in a course")
    public ResponseEntity<ApiResponse<Void>> enrollCourse(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        courseService.enrollCourse(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Enrolled successfully"));
    }

    // GET /api/courses/categories
    @GetMapping("/categories")
    @Operation(summary = "List all categories")
    public ResponseEntity<ApiResponse<List<Category>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(courseService.getAllCategories()));
    }
}
