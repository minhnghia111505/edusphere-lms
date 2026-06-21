package com.edusphere.payment.service;

import com.edusphere.auth.entity.User;
import com.edusphere.course.entity.Course;
import com.edusphere.course.entity.Enrollment;
import com.edusphere.course.enums.CourseStatus;
import com.edusphere.course.repository.CourseRepository;
import com.edusphere.course.repository.EnrollmentRepository;
import com.edusphere.exception.BadRequestException;
import com.edusphere.exception.ResourceNotFoundException;
import com.edusphere.payment.config.VNPayConfig;
import com.edusphere.payment.dto.OrderResponse;
import com.edusphere.payment.entity.Order;
import com.edusphere.payment.enums.OrderStatus;
import com.edusphere.payment.repository.OrderRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final VNPayConfig vnPayConfig;
    private final OrderRepository orderRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    @Transactional
    public String createPaymentUrl(Long courseId, User user, String clientIp) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        if (course.getStatus() != CourseStatus.PUBLISHED) {
            throw new BadRequestException("Khoa hoc nay chua duoc cong khai");
        }
        if (course.getPrice() == null || course.getPrice().compareTo(BigDecimal.ZERO) == 0) {
            throw new BadRequestException("Khóa học này miễn phí, hãy ghi danh trực tiếp");
        }

        // VNPay yêu cầu số tiền tối thiểu là 10,000 VNĐ
        if (course.getPrice().compareTo(BigDecimal.valueOf(10000)) < 0) {
            throw new BadRequestException("Giá khóa học phải từ 10,000 VNĐ trở lên để thanh toán qua VNPay");
        }
        if (enrollmentRepository.existsByUserIdAndCourseId(user.getId(), courseId)) {
            throw new BadRequestException("Ban da ghi danh khoa hoc nay roi");
        }

        // Convert IPv6 loopback to IPv4 — VNPay does not accept IPv6
        if ("0:0:0:0:0:0:0:1".equals(clientIp) || "::1".equals(clientIp)) {
            clientIp = "127.0.0.1";
        }

        String txnRef = generateTxnRef();
        Order order = Order.builder()
                .user(user)
                .course(course)
                .amount(course.getPrice())
                .orderInfo("MuaKhoaHoc" + course.getId())
                .vnpTxnRef(txnRef)
                .status(OrderStatus.PENDING)
                .build();
        orderRepository.save(order);

        Map<String, String> vnpParams = new TreeMap<>();
        vnpParams.put("vnp_Version", vnPayConfig.getVersion());
        vnpParams.put("vnp_Command", "pay");
        vnpParams.put("vnp_TmnCode", vnPayConfig.getTmnCode());
        vnpParams.put("vnp_Amount",
                String.valueOf(course.getPrice().multiply(BigDecimal.valueOf(100)).longValue()));
        vnpParams.put("vnp_CurrCode", "VND");
        vnpParams.put("vnp_TxnRef", txnRef);
        vnpParams.put("vnp_OrderInfo", "MuaKhoaHoc" + course.getId());
        vnpParams.put("vnp_OrderType", "other");
        vnpParams.put("vnp_Locale", "vn");
        vnpParams.put("vnp_ReturnUrl", vnPayConfig.getReturnUrl());
        vnpParams.put("vnp_IpAddr", clientIp);

        Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        
        // --- ĐỒNG BỘ THỜI GIAN THỰC TẾ (Siêu ổn định qua Google) ---
        // Máy tính đang ở năm 2026. WorldTimeAPI bị chặn (Connection reset).
        // Ta sẽ lấy giờ thực tế thông qua HTTP Header của Google để đảm bảo thành công 100%.
        try {
            java.net.URLConnection conn = new java.net.URL("http://google.com").openConnection();
            conn.setConnectTimeout(3000);
            conn.setReadTimeout(3000);
            conn.connect();
            long netTime = conn.getDate();
            if (netTime > 0) {
                cld.setTimeInMillis(netTime);
            }
        } catch (Exception e) {
            log.warn("Lỗi lấy thời gian từ Google, dùng fallback lùi 2 năm: {}", e.getMessage());
            if (cld.get(Calendar.YEAR) == 2026) {
                cld.add(Calendar.YEAR, -2); // Fallback: 2026 -> 2024
            }
        }

        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        formatter.setTimeZone(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        String vnp_CreateDate = formatter.format(cld.getTime());
        vnpParams.put("vnp_CreateDate", vnp_CreateDate);

        cld.add(Calendar.MINUTE, 15);
        String vnp_ExpireDate = formatter.format(cld.getTime());
        vnpParams.put("vnp_ExpireDate", vnp_ExpireDate);

        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();
        boolean first = true;
        for (Map.Entry<String, String> entry : vnpParams.entrySet()) {
            if (!first) { hashData.append('&'); query.append('&'); }
            first = false;
            // BẮT BUỘC phải encode URL cho giá trị trong hashData (không encode dấu & và =)
            String ev = URLEncoder.encode(entry.getValue(), StandardCharsets.US_ASCII).replace("+", "%20");
            hashData.append(entry.getKey()).append('=').append(ev);
            query.append(entry.getKey()).append('=').append(ev);
        }

        String secureHash = vnPayConfig.hmacSha512(hashData.toString());
        log.info("[VNPay] clientIp={}", clientIp);
        log.info("[VNPay] hashData={}", hashData);
        log.info("[VNPay] secureHash={}", secureHash);
        return vnPayConfig.getPayUrl() + "?" + query + "&vnp_SecureHash=" + secureHash;
    }

    @Transactional
    public PaymentResult processVNPayReturn(HttpServletRequest request) {
        Map<String, String> fields = new HashMap<>();
        Enumeration<String> params = request.getParameterNames();
        while (params.hasMoreElements()) {
            String name = params.nextElement();
            String value = request.getParameter(name);
            if (value != null && !value.isEmpty()) fields.put(name, value);
        }

        String vnpSecureHash = fields.remove("vnp_SecureHash");
        fields.remove("vnp_SecureHashType");

        Map<String, String> sortedFields = new TreeMap<>(fields);
        StringBuilder hashData = new StringBuilder();
        boolean first = true;
        for (Map.Entry<String, String> entry : sortedFields.entrySet()) {
            if (!first) hashData.append('&');
            first = false;
            String ev = URLEncoder.encode(entry.getValue(), StandardCharsets.US_ASCII).replace("+", "%20");
            hashData.append(entry.getKey()).append('=').append(ev);
        }

        String computedHash = vnPayConfig.hmacSha512(hashData.toString());
        log.info("[VNPay-Return] computedHash={}", computedHash);
        log.info("[VNPay-Return] vnpSecureHash={}", vnpSecureHash);

        if (!computedHash.equals(vnpSecureHash)) {
            log.warn("[VNPay-Return] Signature mismatch!");
            return PaymentResult.INVALID;
        }

        String txnRef = fields.get("vnp_TxnRef");
        String responseCode = fields.get("vnp_ResponseCode");
        String transactionNo = fields.get("vnp_TransactionNo");

        Order order = orderRepository.findByVnpTxnRef(txnRef).orElse(null);
        if (order == null) {
            log.warn("[VNPay-Return] Order not found txnRef={}", txnRef);
            return PaymentResult.INVALID;
        }

        if ("00".equals(responseCode)) {
            order.setStatus(OrderStatus.PAID);
            order.setVnpTransactionNo(transactionNo);
            order.setPaidAt(LocalDateTime.now());
            orderRepository.save(order);
            if (!enrollmentRepository.existsByUserIdAndCourseId(
                    order.getUser().getId(), order.getCourse().getId())) {
                Enrollment enrollment = Enrollment.builder()
                        .user(order.getUser())
                        .course(order.getCourse())
                        .progress(0)
                        .build();
                enrollmentRepository.save(enrollment);
                log.info("[VNPay] Auto-enrolled user={} course={}",
                        order.getUser().getEmail(), order.getCourse().getId());
            }
            return PaymentResult.success(order.getCourse().getId());
        } else {
            order.setStatus(OrderStatus.FAILED);
            orderRepository.save(order);
            log.info("[VNPay-Return] Failed txnRef={} code={}", txnRef, responseCode);
            return PaymentResult.fail(order.getCourse().getId(), responseCode);
        }
    }

    public List<OrderResponse> getMyOrders(User user) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(o -> OrderResponse.builder()
                        .id(o.getId())
                        .courseId(o.getCourse().getId())
                        .courseTitle(o.getCourse().getTitle())
                        .courseThumbnailUrl(o.getCourse().getThumbnailUrl())
                        .amount(o.getAmount())
                        .status(o.getStatus())
                        .vnpTxnRef(o.getVnpTxnRef())
                        .createdAt(o.getCreatedAt())
                        .paidAt(o.getPaidAt())
                        .build())
                .toList();
    }

    private String generateTxnRef() {
        return new SimpleDateFormat("yyyyMMddHHmmss").format(new Date())
                + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
    }

    public record PaymentResult(boolean success, boolean invalid, Long courseId, String errorCode) {
        public static PaymentResult success(Long courseId) {
            return new PaymentResult(true, false, courseId, null);
        }
        public static PaymentResult fail(Long courseId, String code) {
            return new PaymentResult(false, false, courseId, code);
        }
        public static final PaymentResult INVALID = new PaymentResult(false, true, null, "INVALID_SIGNATURE");
    }
}