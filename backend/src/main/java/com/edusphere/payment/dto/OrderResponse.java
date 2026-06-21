package com.edusphere.payment.dto;

import com.edusphere.payment.enums.OrderStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class OrderResponse {
    private Long id;
    private Long courseId;
    private String courseTitle;
    private String courseThumbnailUrl;
    private BigDecimal amount;
    private OrderStatus status;
    private String vnpTxnRef;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;
}
