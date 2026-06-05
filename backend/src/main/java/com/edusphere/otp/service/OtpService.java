package com.edusphere.otp.service;

import com.edusphere.auth.entity.User;
import com.edusphere.auth.repository.UserRepository;
import com.edusphere.exception.BadRequestException;
import com.edusphere.exception.ResourceNotFoundException;
import com.edusphere.otp.entity.Otp;
import com.edusphere.otp.enums.OtpType;
import com.edusphere.otp.repository.OtpRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;

/**
 * OTP service — generates, validates OTPs and handles the forgot password flow.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class OtpService {

    private final OtpRepository otpRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    @Value("${otp.expiration-minutes:10}")
    private int otpExpirationMinutes;

    @Value("${otp.length:6}")
    private int otpLength;

    private static final SecureRandom RANDOM = new SecureRandom();

    // ===== Forgot Password Flow =====

    /**
     * Step 1: Send forgot password OTP to email.
     */
    @Transactional
    public void sendForgotPasswordOtp(String email) {
        // Check if user exists
        if (!userRepository.existsByEmail(email)) {
            // Return silently for security (don't reveal if email exists)
            log.warn("Forgot password requested for non-existing email: {}", email);
            return;
        }

        // Invalidate previous OTPs
        otpRepository.invalidateAllByEmailAndType(email, OtpType.FORGOT_PASSWORD);

        // Generate and save new OTP
        String code = generateOtpCode();
        Otp otp = Otp.builder()
                .email(email)
                .otpCode(code)
                .type(OtpType.FORGOT_PASSWORD)
                .isUsed(false)
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpirationMinutes))
                .build();

        otpRepository.save(otp);

        // Send email asynchronously
        emailService.sendForgotPasswordEmail(email, code, otpExpirationMinutes);
        log.info("Forgot password OTP sent to: {}", email);
    }

    /**
     * Step 2: Verify OTP code.
     */
    @Transactional
    public void verifyOtp(String email, String code, OtpType type) {
        Otp otp = otpRepository.findValidOtp(email, type)
                .orElseThrow(() -> new BadRequestException(
                        "Invalid or expired OTP. Please request a new one."));

        if (!otp.getOtpCode().equals(code)) {
            throw new BadRequestException("Incorrect OTP code.");
        }

        // Mark as used
        otp.setIsUsed(true);
        otpRepository.save(otp);
        log.info("OTP verified successfully for: {}", email);
    }

    /**
     * Step 3: Reset password after OTP verification.
     * Note: OTP must be verified before calling this method.
     */
    @Transactional
    public void resetPassword(String email, String newPassword) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        log.info("Password reset successfully for: {}", email);
    }

    /**
     * Resend OTP — invalidate old ones and send new.
     */
    @Transactional
    public void resendOtp(String email, OtpType type) {
        if (!userRepository.existsByEmail(email)) {
            return; // Silent fail for security
        }

        otpRepository.invalidateAllByEmailAndType(email, type);

        String code = generateOtpCode();
        Otp otp = Otp.builder()
                .email(email)
                .otpCode(code)
                .type(type)
                .isUsed(false)
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpirationMinutes))
                .build();

        otpRepository.save(otp);
        emailService.sendForgotPasswordEmail(email, code, otpExpirationMinutes);
        log.info("OTP resent to: {}", email);
    }

    // ===== Scheduled cleanup =====

    /**
     * Clean up expired and used OTPs every hour.
     */
    @Scheduled(cron = "0 0 * * * *")
    @Transactional
    public void cleanupExpiredOtps() {
        otpRepository.deleteExpiredAndUsed();
        log.debug("Expired OTPs cleaned up");
    }

    // ===== Private helper =====

    private String generateOtpCode() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < otpLength; i++) {
            sb.append(RANDOM.nextInt(10));
        }
        return sb.toString();
    }
}
