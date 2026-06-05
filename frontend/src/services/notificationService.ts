import apiClient from "@/lib/apiClient";
import { ApiResponse, PageResponse, Notification } from "@/types";

export const notificationService = {
  getNotifications: (params?: { page?: number; size?: number }) =>
    apiClient.get<ApiResponse<PageResponse<Notification>>>("/api/notifications", { params }),

  getUnreadCount: () =>
    apiClient.get<ApiResponse<{ count: number }>>("/api/notifications/unread-count"),

  markAsRead: (id: number) =>
    apiClient.put<ApiResponse<null>>(`/api/notifications/${id}/read`),

  markAllAsRead: () =>
    apiClient.put<ApiResponse<null>>("/api/notifications/read-all"),
};
