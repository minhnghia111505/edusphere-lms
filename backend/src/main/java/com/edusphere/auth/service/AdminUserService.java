package com.edusphere.auth.service;

import com.edusphere.auth.dto.request.AdminCreateUserRequest;
import com.edusphere.auth.dto.request.AdminUpdateUserRequest;
import com.edusphere.auth.dto.response.UserResponse;
import com.edusphere.auth.dto.response.UserStatsResponse;
import com.edusphere.auth.entity.User;
import com.edusphere.auth.enums.Role;
import com.edusphere.auth.repository.UserRepository;
import com.edusphere.exception.BadRequestException;
import com.edusphere.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Admin-only service for user management.
 * Allows admins to view, create, update, toggle status, and delete users.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AdminUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // ===== List / Search =====

    /**
     * Get paginated list of users with optional keyword search and role filter.
     */
    public Page<UserResponse> getUsers(String keyword, String roleStr, Pageable pageable) {
        Role role = null;
        if (roleStr != null && !roleStr.isBlank()) {
            try {
                role = Role.valueOf(roleStr.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid role: " + roleStr);
            }
        }
        String kw = (keyword != null && !keyword.isBlank()) ? keyword.trim() : null;
        return userRepository.searchUsers(kw, role, pageable)
                .map(UserResponse::fromEntity);
    }

    // ===== Get One =====

    public UserResponse getUserById(Long id) {
        User user = findUserOrThrow(id);
        return UserResponse.fromEntity(user);
    }

    // ===== Create =====

    @Transactional
    public UserResponse createUser(AdminCreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email đã tồn tại: " + request.getEmail());
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .isActive(true)
                .build();

        User saved = userRepository.save(user);
        log.info("Admin created user: {} with role {}", saved.getEmail(), saved.getRole());
        return UserResponse.fromEntity(saved);
    }

    // ===== Update =====

    @Transactional
    public UserResponse updateUser(Long id, AdminUpdateUserRequest request, Long currentAdminId) {
        User user = findUserOrThrow(id);

        // Prevent admin from revoking their own admin role
        if (id.equals(currentAdminId) && request.getRole() != Role.ADMIN) {
            throw new BadRequestException("Bạn không thể tự thay đổi role của chính mình.");
        }

        user.setFullName(request.getFullName());
        user.setRole(request.getRole());
        user.setIsActive(request.getIsActive());

        User saved = userRepository.save(user);
        log.info("Admin updated user id={}: role={}, active={}", id, saved.getRole(), saved.getIsActive());
        return UserResponse.fromEntity(saved);
    }

    // ===== Toggle Status =====

    @Transactional
    public UserResponse toggleUserStatus(Long id, Long currentAdminId) {
        if (id.equals(currentAdminId)) {
            throw new BadRequestException("Bạn không thể vô hiệu hóa tài khoản của chính mình.");
        }

        User user = findUserOrThrow(id);
        user.setIsActive(!user.getIsActive());
        User saved = userRepository.save(user);
        log.info("Admin toggled status for user id={}: isActive={}", id, saved.getIsActive());
        return UserResponse.fromEntity(saved);
    }

    // ===== Delete =====

    @Transactional
    public void deleteUser(Long id, Long currentAdminId) {
        if (id.equals(currentAdminId)) {
            throw new BadRequestException("Bạn không thể xóa tài khoản của chính mình.");
        }
        User user = findUserOrThrow(id);
        userRepository.delete(user);
        log.info("Admin deleted user id={}", id);
    }

    // ===== Stats =====

    public UserStatsResponse getStats() {
        LocalDateTime startOfMonth = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        return UserStatsResponse.builder()
                .totalUsers(userRepository.count())
                .totalAdmins(userRepository.countByRole(Role.ADMIN))
                .totalTeachers(userRepository.countByRole(Role.TEACHER))
                .totalStudents(userRepository.countByRole(Role.STUDENT))
                .newUsersThisMonth(userRepository.countByCreatedAtAfter(startOfMonth))
                .build();
    }

    // ===== Helper =====

    private User findUserOrThrow(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng với id: " + id));
    }
}
