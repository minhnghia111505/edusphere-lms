package com.edusphere.auth.controller;

import com.edusphere.auth.dto.request.ForgotPasswordRequest;
import com.edusphere.auth.dto.request.ResetPasswordRequest;
import com.edusphere.auth.dto.request.VerifyOtpRequest;
import com.edusphere.common.dto.ApiResponse;
import com.edusphere.otp.enums.OtpType;
import com.edusphere.otp.service.OtpService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Password Reset controller — forgot password flow using OTP.
 * Flow: forgotPassword → verifyOtp → resetPassword
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Auth endpoints")
public class PasswordResetController {

    private final OtpService otpService;

    // ===== POST /api/auth/forgot-password =====
    @PostMapping("/forgot-password")
    @Operation(summary = "Step 1: Send OTP to email for password reset")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {

        otpService.sendForgotPasswordOtp(request.getEmail());
        return ResponseEntity.ok(
                ApiResponse.success("If the email exists, an OTP has been sent.")
        );
    }

    // ===== POST /api/auth/verify-otp =====
    @PostMapping("/verify-otp")
    @Operation(summary = "Step 2: Verify OTP code")
    public ResponseEntity<ApiResponse<Void>> verifyOtp(
            @Valid @RequestBody VerifyOtpRequest request) {
        // Only verify, do not mark as used yet
        otpService.verifyOtp(request.getEmail(), request.getOtpCode(), OtpType.FORGOT_PASSWORD, false);
        return ResponseEntity.ok(ApiResponse.success("OTP verified successfully"));
    }

    // ===== POST /api/auth/reset-password =====
    @PostMapping("/reset-password")
    @Operation(summary = "Step 3: Reset password — verifies OTP then updates password atomically")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {

        // SECURITY FIX: Always verify OTP before resetting password.
        // This prevents direct calls to this endpoint without a valid OTP.
        // We mark it as used here since this is the final step.
        otpService.verifyOtp(request.getEmail(), request.getOtpCode(), OtpType.FORGOT_PASSWORD, true);
        otpService.resetPassword(request.getEmail(), request.getNewPassword());
        return ResponseEntity.ok(ApiResponse.success("Password reset successfully. Please login."));
    }

    // ===== POST /api/auth/resend-otp =====
    @PostMapping("/resend-otp")
    @Operation(summary = "Resend OTP code to email")
    public ResponseEntity<ApiResponse<Void>> resendOtp(
            @Valid @RequestBody ForgotPasswordRequest request) {

        otpService.resendOtp(request.getEmail(), OtpType.FORGOT_PASSWORD);
        return ResponseEntity.ok(
                ApiResponse.success("A new OTP has been sent to your email.")
        );
    }
}
