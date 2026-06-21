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

        // FIX: Save the new OTP FIRST to get its generated ID.
        // Then invalidate OLD OTPs by excluding the new one's ID.
        // This prevents the bulk UPDATE from accidentally setting is_used=true
        // on the new OTP within the same Hibernate transaction/session.
        String code = generateOtpCode();
        Otp otp = Otp.builder()
                .email(email)
                .otpCode(code)
                .type(OtpType.FORGOT_PASSWORD)
                .isUsed(false)
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpirationMinutes))
                .build();

        Otp savedOtp = otpRepository.save(otp);

        // Invalidate all OLD OTPs (excluding the one we just created)
        otpRepository.invalidateOldOtps(email, OtpType.FORGOT_PASSWORD, savedOtp.getId());

        // Send email asynchronously
        emailService.sendForgotPasswordEmail(email, code, otpExpirationMinutes);
        log.info("Forgot password OTP sent to: {}", email);
    }

    /**
     * Step 2: Verify OTP code.
     */
    @Transactional
    public void verifyOtp(String email, String code, OtpType type, boolean markAsUsed) {
        LocalDateTime now = LocalDateTime.now();
        log.info("[OTP-VERIFY] Checking OTP — email={}, type={}, inputCode={}, now={}",
                email, type, code, now);

        Otp otp = otpRepository.findValidOtp(email, type, now)
                .orElseThrow(() -> {
                    log.warn("[OTP-VERIFY] No valid OTP found in DB for email={}, type={}, now={}",
                            email, type, now);
                    return new BadRequestException("Invalid or expired OTP. Please request a new one.");
                });

        log.info("[OTP-VERIFY] Found OTP — id={}, storedCode={}, expiresAt={}, isUsed={}",
                otp.getId(), otp.getOtpCode(), otp.getExpiresAt(), otp.getIsUsed());

        if (!otp.getOtpCode().equals(code)) {
            log.warn("[OTP-VERIFY] Code mismatch — expected={}, got={}", otp.getOtpCode(), code);
            throw new BadRequestException("Incorrect OTP code.");
        }

        if (markAsUsed) {
            otp.setIsUsed(true);
            otpRepository.save(otp);
            log.info("[OTP-VERIFY] OTP marked as used — id={}", otp.getId());
        }
        log.info("[OTP-VERIFY] OTP verified OK for email={} (markAsUsed={})", email, markAsUsed);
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

        // FIX: Same pattern — save new OTP first, then invalidate old ones excluding the new id.
        String code = generateOtpCode();
        Otp otp = Otp.builder()
                .email(email)
                .otpCode(code)
                .type(type)
                .isUsed(false)
                .expiresAt(LocalDateTime.now().plusMinutes(otpExpirationMinutes))
                .build();

        Otp savedOtp = otpRepository.save(otp);

        // Invalidate all OLD OTPs (excluding the new one)
        otpRepository.invalidateOldOtps(email, type, savedOtp.getId());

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
