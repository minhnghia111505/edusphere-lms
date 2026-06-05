package com.edusphere.otp.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

/**
 * Email service — sends HTML emails via Gmail SMTP.
 * All methods are @Async to avoid blocking the main thread.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${spring.mail.username}")
    private String fromEmail;

    /**
     * Send OTP verification email.
     *
     * @param toEmail   recipient email
     * @param otpCode   the OTP code
     * @param expiryMin expiry in minutes
     */
    @Async
    public void sendOtpEmail(String toEmail, String otpCode, int expiryMin) {
        try {
            Context context = new Context();
            context.setVariable("otpCode", otpCode);
            context.setVariable("expiryMin", expiryMin);

            String htmlContent = templateEngine.process("email-otp", context);

            sendHtmlEmail(toEmail, "EduSphere — Verify Your Email", htmlContent);
            log.info("OTP email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send OTP email to {}: {}", toEmail, e.getMessage());
        }
    }

    /**
     * Send password reset OTP email.
     *
     * @param toEmail   recipient email
     * @param otpCode   the OTP code
     * @param expiryMin expiry in minutes
     */
    @Async
    public void sendForgotPasswordEmail(String toEmail, String otpCode, int expiryMin) {
        try {
            Context context = new Context();
            context.setVariable("otpCode", otpCode);
            context.setVariable("expiryMin", expiryMin);

            String htmlContent = templateEngine.process("email-forgot-password", context);

            sendHtmlEmail(toEmail, "EduSphere — Reset Your Password", htmlContent);
            log.info("Forgot password email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send forgot password email to {}: {}", toEmail, e.getMessage());
        }
    }

    // ===== Private helper =====

    private void sendHtmlEmail(String to, String subject, String htmlContent)
            throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true); // true = isHtml

        mailSender.send(message);
    }
}
