import apiClient from "@/lib/apiClient";
import { ApiResponse, Lesson } from "@/types";

export const lessonService = {
  getLessonsByCourse: (courseId: number) =>
    apiClient.get<ApiResponse<Lesson[]>>(`/api/courses/${courseId}/lessons`),

  getLessonById: (id: number) =>
    apiClient.get<ApiResponse<Lesson>>(`/api/lessons/${id}`),

  createLesson: (courseId: number, data: Partial<Lesson>) =>
    apiClient.post<ApiResponse<Lesson>>(`/api/courses/${courseId}/lessons`, data),

  updateLesson: (id: number, data: Partial<Lesson>) =>
    apiClient.put<ApiResponse<Lesson>>(`/api/lessons/${id}`, data),

  deleteLesson: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/api/lessons/${id}`),

  updateProgress: (id: number, watchedSeconds: number) =>
    apiClient.post<ApiResponse<null>>(`/api/lessons/${id}/progress`, { watchedSeconds }),
};
