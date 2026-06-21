package com.edusphere.course.dto.response;

import com.edusphere.auth.dto.response.UserResponse;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

/**
 * Admin-only dashboard overview combining user + course + enrollment stats.
 */
@Getter
@Builder
public class AdminDashboardResponse {

    // User stats
    private long totalUsers;
    private long totalAdmins;
    private long totalTeachers;
    private long totalStudents;
    private long newUsersThisMonth;

    // Course stats
    private long totalCourses;
    private long publishedCourses;
    private long draftCourses;

    // Enrollment stats
    private long totalEnrollments;

    // Recent activity
    private List<UserResponse> recentUsers;
    private List<CourseResponse> recentCourses;
}
