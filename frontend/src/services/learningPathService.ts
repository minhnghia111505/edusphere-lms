import apiClient from "@/lib/apiClient";
import { ApiResponse, LearningPath, LearningPathRequest } from "@/types";

export const learningPathService = {
  // ─── Public / Student ────────────────────────────────────────────────────

  /** Danh sách tất cả lộ trình đã publish */
  getAll: () =>
    apiClient.get<ApiResponse<LearningPath[]>>("/api/learning-paths"),

  /** Lộ trình đang học của student */
  getMyPaths: () =>
    apiClient.get<ApiResponse<LearningPath[]>>("/api/learning-paths/my"),

  /** Chi tiết một lộ trình */
  getById: (id: number) =>
    apiClient.get<ApiResponse<LearningPath>>(`/api/learning-paths/${id}`),

  /** Ghi danh vào toàn bộ lộ trình (1 click) */
  enroll: (id: number) =>
    apiClient.post<ApiResponse<null>>(`/api/learning-paths/${id}/enroll`),

  // ─── Teacher / Admin ─────────────────────────────────────────────────────

  /** Lộ trình mình tạo (trang quản lý) */
  getManagePaths: () =>
    apiClient.get<ApiResponse<LearningPath[]>>("/api/learning-paths/manage"),

  /** Tạo lộ trình mới */
  create: (data: LearningPathRequest) =>
    apiClient.post<ApiResponse<LearningPath>>("/api/learning-paths", data),

  /** Cập nhật lộ trình */
  update: (id: number, data: Partial<LearningPathRequest>) =>
    apiClient.put<ApiResponse<LearningPath>>(`/api/learning-paths/${id}`, data),

  /** Xóa lộ trình */
  delete: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/api/learning-paths/${id}`),

  /** Thêm khóa học vào lộ trình */
  addCourse: (pathId: number, courseId: number) =>
    apiClient.post<ApiResponse<LearningPath>>(`/api/learning-paths/${pathId}/courses`, { courseId }),

  /** Xóa khóa học khỏi lộ trình */
  removeCourse: (pathId: number, courseId: number) =>
    apiClient.delete<ApiResponse<LearningPath>>(`/api/learning-paths/${pathId}/courses/${courseId}`),

  /** Sắp xếp lại thứ tự */
  reorder: (pathId: number, courseIds: number[]) =>
    apiClient.put<ApiResponse<LearningPath>>(`/api/learning-paths/${pathId}/courses/reorder`, { courseIds }),
};
