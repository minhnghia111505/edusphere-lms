import apiClient from "@/lib/apiClient";
import { ApiResponse } from "@/types";
import { OrderResponse } from "@/types";

export const paymentService = {
  /**
   * Lấy URL thanh toán VNPay cho một khóa học.
   * Sau khi có URL, dùng window.location.href = url để chuyển hướng.
   */
  createPaymentUrl: (courseId: number) =>
    apiClient.get<ApiResponse<{ paymentUrl: string }>>("/api/payments/create-url", {
      params: { courseId },
    }),

  /** Lịch sử giao dịch của user hiện tại */
  getMyOrders: () =>
    apiClient.get<ApiResponse<OrderResponse[]>>("/api/payments/my-orders"),
};
