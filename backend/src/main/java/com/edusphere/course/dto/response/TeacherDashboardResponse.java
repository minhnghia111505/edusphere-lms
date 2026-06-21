package com.edusphere.course.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

/**
 * Teacher dashboard: stats about their courses and students.
 */
@Getter
@Builder
public class TeacherDashboardResponse {

    private long totalCourses;
    private long publishedCourses;
    private long draftCourses;
    private long totalStudents;   // total enrollments across all their courses

    private List<CourseResponse> courses; // their courses with enrollmentCount
}
