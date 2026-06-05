import apiClient from "@/lib/apiClient";
import { ApiResponse, AuthResponse, LoginRequest, RegisterRequest, User } from "@/types";

export const authService = {
  login: (data: LoginRequest) =>
    apiClient.post<ApiResponse<AuthResponse>>("/api/auth/login", data),

  register: (data: RegisterRequest) =>
    apiClient.post<ApiResponse<User>>("/api/auth/register", data),

  logout: () =>
    apiClient.post<ApiResponse<null>>("/api/auth/logout"),

  me: () =>
    apiClient.get<ApiResponse<User>>("/api/auth/me"),

  refreshToken: (refreshToken: string) =>
    apiClient.post<ApiResponse<AuthResponse>>("/api/auth/refresh-token", { refreshToken }),

  forgotPassword: (email: string) =>
    apiClient.post<ApiResponse<null>>("/api/auth/forgot-password", { email }),

  verifyOtp: (email: string, otpCode: string) =>
    apiClient.post<ApiResponse<null>>("/api/auth/verify-otp", { email, otpCode }),

  resetPassword: (email: string, otpCode: string, newPassword: string) =>
    apiClient.post<ApiResponse<null>>("/api/auth/reset-password", {
      email,
      otpCode,
      newPassword,
    }),

  resendOtp: (email: string) =>
    apiClient.post<ApiResponse<null>>("/api/auth/resend-otp", { email }),
};
