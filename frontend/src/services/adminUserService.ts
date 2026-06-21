import apiClient from "@/lib/apiClient";
import { User, UserStats, PageResponse } from "@/types";

export interface AdminCreateUserData {
  fullName: string;
  email: string;
  password: string;
  role: "STUDENT" | "TEACHER" | "ADMIN";
}

export interface AdminUpdateUserData {
  fullName: string;
  role: "STUDENT" | "TEACHER" | "ADMIN";
  isActive: boolean;
}

export const adminUserService = {
  /** Get user statistics for the admin dashboard */
  getStats: () =>
    apiClient.get<{ data: UserStats }>("/api/admin/users/stats"),

  /** List users with optional keyword search and role filter */
  getUsers: (params: { keyword?: string; role?: string; page?: number; size?: number }) =>
    apiClient.get<{ data: PageResponse<User> }>("/api/admin/users", { params }),

  /** Get a single user by ID */
  getUserById: (id: number) =>
    apiClient.get<{ data: User }>(`/api/admin/users/${id}`),

  /** Create a new user account */
  createUser: (data: AdminCreateUserData) =>
    apiClient.post<{ data: User }>("/api/admin/users", data),

  /** Update user name, role, and active status */
  updateUser: (id: number, data: AdminUpdateUserData) =>
    apiClient.put<{ data: User }>(`/api/admin/users/${id}`, data),

  /** Toggle a user's active/inactive state */
  toggleStatus: (id: number) =>
    apiClient.patch<{ data: User }>(`/api/admin/users/${id}/toggle-status`),

  /** Permanently delete a user account */
  deleteUser: (id: number) =>
    apiClient.delete(`/api/admin/users/${id}`),
};
