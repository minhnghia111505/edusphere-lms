package com.edusphere.payment.entity;

import com.edusphere.auth.entity.User;
import com.edusphere.course.entity.Course;
import com.edusphere.payment.enums.OrderStatus;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Order entity — tracks payment transactions for course purchases.
 */
@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(name = "order_info", length = 500)
    private String orderInfo;

    /** Mã giao dịch độc nhất — gửi sang VNPay, dùng để đối soát */
    @Column(name = "vnp_txn_ref", unique = true, length = 50)
    private String vnpTxnRef;

    /** Mã giao dịch của VNPay trả về sau khi thanh toán */
    @Column(name = "vnp_transaction_no", length = 50)
    private String vnpTransactionNo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private OrderStatus status = OrderStatus.PENDING;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
