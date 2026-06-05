import apiClient from "@/lib/apiClient";
import { ApiResponse, PageResponse, Course, CourseRequest, Category, Enrollment } from "@/types";

export const courseService = {
  // Public
  getPublishedCourses: (params?: { keyword?: string; categoryId?: number; page?: number; size?: number }) =>
    apiClient.get<ApiResponse<PageResponse<Course>>>("/api/courses", { params }),

  getCourseById: (id: number) =>
    apiClient.get<ApiResponse<Course>>(`/api/courses/${id}`),

  getCategories: () =>
    apiClient.get<ApiResponse<Category[]>>("/api/courses/categories"),

  // Teacher/Admin
  getMyCourses: (params?: { page?: number; size?: number }) =>
    apiClient.get<ApiResponse<PageResponse<Course>>>("/api/courses/my", { params }),

  createCourse: (data: CourseRequest) =>
    apiClient.post<ApiResponse<Course>>("/api/courses", data),

  updateCourse: (id: number, data: Partial<CourseRequest>) =>
    apiClient.put<ApiResponse<Course>>(`/api/courses/${id}`, data),

  deleteCourse: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/api/courses/${id}`),

  publishCourse: (id: number) =>
    apiClient.post<ApiResponse<Course>>(`/api/courses/${id}/publish`),

  // Student
  enrollCourse: (id: number) =>
    apiClient.post<ApiResponse<null>>(`/api/courses/${id}/enroll`),
};
