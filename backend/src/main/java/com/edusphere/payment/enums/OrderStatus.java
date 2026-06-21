package com.edusphere.payment.enums;

public enum OrderStatus {
    PENDING,   // Đã tạo đơn, chờ thanh toán
    PAID,      // Đã thanh toán thành công
    FAILED,    // Thanh toán thất bại / bị hủy
    REFUNDED   // Đã hoàn tiền (dự phòng)
}
