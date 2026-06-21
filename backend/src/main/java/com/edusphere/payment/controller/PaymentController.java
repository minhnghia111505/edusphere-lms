package com.edusphere.payment.controller;

import com.edusphere.auth.entity.User;
import com.edusphere.common.dto.ApiResponse;
import com.edusphere.payment.dto.OrderResponse;
import com.edusphere.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

/**
 * Payment REST Controller — VNPay integration.
 */
@Slf4j
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Tích hợp thanh toán VNPay")
public class PaymentController {

    private final PaymentService paymentService;

    @Value("${app.frontend-url:http://localhost:3000}")
    private String frontendUrl;

    // ─── Tạo link thanh toán VNPay ───────────────────────────────────────────

    @GetMapping("/create-url")
    @Operation(summary = "Lấy URL thanh toán VNPay cho một khóa học")
    public ResponseEntity<ApiResponse<Map<String, String>>> createPaymentUrl(
            @RequestParam Long courseId,
            @AuthenticationPrincipal User currentUser,
            HttpServletRequest request) {

        String clientIp = getClientIp(request);
        String paymentUrl = paymentService.createPaymentUrl(courseId, currentUser, clientIp);
        return ResponseEntity.ok(ApiResponse.success(Map.of("paymentUrl", paymentUrl)));
    }

    // ─── VNPay Redirect Return ────────────────────────────────────────────────

    /**
     * VNPay sẽ redirect trình duyệt học viên về đây sau khi thanh toán xong.
     * Endpoint này KHÔNG yêu cầu xác thực JWT (vì VNPay gọi trực tiếp redirect).
     * Sau xử lý, redirect tiếp về Frontend để hiển thị kết quả.
     */
    @GetMapping("/vnpay-return")
    @Operation(summary = "VNPay return URL — xử lý kết quả thanh toán và redirect về Frontend")
    public void vnpayReturn(HttpServletRequest request, HttpServletResponse response)
            throws IOException {

        PaymentService.PaymentResult result = paymentService.processVNPayReturn(request);

        String redirectUrl;
        if (result.invalid()) {
            redirectUrl = frontendUrl + "/dashboard/payment/result?status=invalid";
        } else if (result.success()) {
            redirectUrl = frontendUrl + "/dashboard/payment/result?status=success&courseId=" + result.courseId();
        } else {
            redirectUrl = frontendUrl + "/dashboard/payment/result?status=failed&courseId="
                    + result.courseId() + "&code=" + result.errorCode();
        }

        response.sendRedirect(redirectUrl);
    }

    // ─── Lịch sử giao dịch ───────────────────────────────────────────────────

    @GetMapping("/my-orders")
    @Operation(summary = "Lịch sử giao dịch của user hiện tại")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getMyOrders(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getMyOrders(currentUser)));
    }

    // ─── Helper ──────────────────────────────────────────────────────────────

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        // Nếu có nhiều IP (proxy chain), lấy IP đầu tiên
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return (ip == null || ip.isEmpty()) ? "127.0.0.1" : ip;
    }
}
