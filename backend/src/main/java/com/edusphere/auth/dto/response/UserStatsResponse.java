package com.edusphere.auth.dto.response;

import lombok.Builder;
import lombok.Getter;

/**
 * Summary statistics for the admin user management dashboard.
 */
@Getter
@Builder
public class UserStatsResponse {

    private long totalUsers;
    private long totalAdmins;
    private long totalTeachers;
    private long totalStudents;
    private long newUsersThisMonth;
}
