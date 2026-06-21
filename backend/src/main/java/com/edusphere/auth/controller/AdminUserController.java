package com.edusphere.auth.controller;

import com.edusphere.auth.dto.request.AdminCreateUserRequest;
import com.edusphere.auth.dto.request.AdminUpdateUserRequest;
import com.edusphere.auth.dto.response.UserResponse;
import com.edusphere.auth.dto.response.UserStatsResponse;
import com.edusphere.auth.entity.User;
import com.edusphere.auth.service.AdminUserService;
import com.edusphere.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Admin-only REST controller for user management.
 * All endpoints require ADMIN role.
 */
@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin — User Management", description = "CRUD operations on user accounts (ADMIN only)")
public class AdminUserController {

    private final AdminUserService adminUserService;

    // ===== GET /api/admin/users/stats =====
    @GetMapping("/stats")
    @Operation(summary = "Get user statistics")
    public ResponseEntity<ApiResponse<UserStatsResponse>> getStats() {
        return ResponseEntity.ok(ApiResponse.success(adminUserService.getStats()));
    }

    // ===== GET /api/admin/users =====
    @GetMapping
    @Operation(summary = "List users with optional search and role filter")
    public ResponseEntity<ApiResponse<Page<UserResponse>>> getUsers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success(adminUserService.getUsers(keyword, role, pageable)));
    }

    // ===== GET /api/admin/users/{id} =====
    @GetMapping("/{id}")
    @Operation(summary = "Get user by id")
    public ResponseEntity<ApiResponse<UserResponse>> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(adminUserService.getUserById(id)));
    }

    // ===== POST /api/admin/users =====
    @PostMapping
    @Operation(summary = "Create a new user (admin can specify role)")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(
            @Valid @RequestBody AdminCreateUserRequest request) {
        UserResponse created = adminUserService.createUser(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Tạo người dùng thành công", created));
    }

    // ===== PUT /api/admin/users/{id} =====
    @PutMapping("/{id}")
    @Operation(summary = "Update user info (name, role, active status)")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateUserRequest request,
            @AuthenticationPrincipal User currentUser) {
        UserResponse updated = adminUserService.updateUser(id, request, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Cập nhật người dùng thành công", updated));
    }

    // ===== PATCH /api/admin/users/{id}/toggle-status =====
    @PatchMapping("/{id}/toggle-status")
    @Operation(summary = "Toggle user active/inactive status")
    public ResponseEntity<ApiResponse<UserResponse>> toggleStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        UserResponse updated = adminUserService.toggleUserStatus(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Cập nhật trạng thái thành công", updated));
    }

    // ===== DELETE /api/admin/users/{id} =====
    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a user account")
    public ResponseEntity<ApiResponse<Void>> deleteUser(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        adminUserService.deleteUser(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success("Đã xóa người dùng"));
    }
}
