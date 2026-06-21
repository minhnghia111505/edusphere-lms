package com.edusphere.course.controller;

import com.edusphere.auth.dto.response.UserResponse;
import com.edusphere.auth.entity.User;
import com.edusphere.auth.enums.Role;
import com.edusphere.auth.repository.UserRepository;
import com.edusphere.common.dto.ApiResponse;
import com.edusphere.course.dto.response.AdminDashboardResponse;
import com.edusphere.course.dto.response.CourseResponse;
import com.edusphere.course.dto.response.TeacherDashboardResponse;
import com.edusphere.course.enums.CourseStatus;
import com.edusphere.course.repository.CourseRepository;
import com.edusphere.course.repository.EnrollmentRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Dashboard statistics controller — returns role-specific data for the home page.
 */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Role-specific dashboard statistics")
public class DashboardController {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    // ===== GET /api/dashboard/admin =====
    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Admin overview: user stats, course stats, recent activity")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getAdminDashboard() {

        LocalDateTime startOfMonth = LocalDateTime.now()
                .withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0).withNano(0);

        // User stats
        long totalUsers    = userRepository.count();
        long totalAdmins   = userRepository.countByRole(Role.ADMIN);
        long totalTeachers = userRepository.countByRole(Role.TEACHER);
        long totalStudents = userRepository.countByRole(Role.STUDENT);
        long newThisMonth  = userRepository.countByCreatedAtAfter(startOfMonth);

        // Course stats
        long totalCourses     = courseRepository.count();
        long publishedCourses = courseRepository.countByStatus(CourseStatus.PUBLISHED);
        long draftCourses     = courseRepository.countByStatus(CourseStatus.DRAFT);

        // Enrollment stats
        long totalEnrollments = enrollmentRepository.count();

        // Recent users (5 newest)
        List<UserResponse> recentUsers = userRepository
                .findAll(PageRequest.of(0, 5, Sort.by("createdAt").descending()))
                .stream()
                .map(UserResponse::fromEntity)
                .collect(Collectors.toList());

        // Recent courses (5 newest)
        List<CourseResponse> recentCourses = courseRepository.findTop5ByOrderByCreatedAtDesc()
                .stream()
                .map(c -> CourseResponse.fromEntity(c, enrollmentRepository.countByCourseId(c.getId())))
                .collect(Collectors.toList());

        AdminDashboardResponse data = AdminDashboardResponse.builder()
                .totalUsers(totalUsers)
                .totalAdmins(totalAdmins)
                .totalTeachers(totalTeachers)
                .totalStudents(totalStudents)
                .newUsersThisMonth(newThisMonth)
                .totalCourses(totalCourses)
                .publishedCourses(publishedCourses)
                .draftCourses(draftCourses)
                .totalEnrollments(totalEnrollments)
                .recentUsers(recentUsers)
                .recentCourses(recentCourses)
                .build();

        return ResponseEntity.ok(ApiResponse.success(data));
    }

    // ===== GET /api/dashboard/teacher =====
    @GetMapping("/teacher")
    @PreAuthorize("hasAnyRole('TEACHER','ADMIN')")
    @Operation(summary = "Teacher overview: my courses, enrollment counts, draft vs published")
    public ResponseEntity<ApiResponse<TeacherDashboardResponse>> getTeacherDashboard(
            @AuthenticationPrincipal User currentUser) {

        Long teacherId = currentUser.getId();

        long totalCourses     = courseRepository.countByTeacherId(teacherId);
        long publishedCourses = courseRepository.countByTeacherIdAndStatus(teacherId, CourseStatus.PUBLISHED);
        long draftCourses     = courseRepository.countByTeacherIdAndStatus(teacherId, CourseStatus.DRAFT);
        long totalStudents    = enrollmentRepository.countByTeacherId(teacherId);

        List<CourseResponse> courses = courseRepository.findByTeacherId(teacherId)
                .stream()
                .map(c -> CourseResponse.fromEntity(c, enrollmentRepository.countByCourseId(c.getId())))
                .collect(Collectors.toList());

        TeacherDashboardResponse data = TeacherDashboardResponse.builder()
                .totalCourses(totalCourses)
                .publishedCourses(publishedCourses)
                .draftCourses(draftCourses)
                .totalStudents(totalStudents)
                .courses(courses)
                .build();

        return ResponseEntity.ok(ApiResponse.success(data));
    }
}
