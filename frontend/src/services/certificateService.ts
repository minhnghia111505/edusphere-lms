import apiClient from "@/lib/apiClient";
import { ApiResponse, Certificate } from "@/types";

export const certificateService = {
  generateCertificate: (courseId: number) =>
    apiClient.post<ApiResponse<Certificate>>(`/api/certificates/generate/${courseId}`),

  getMyCertificates: () =>
    apiClient.get<ApiResponse<Certificate[]>>("/api/certificates/my"),

  getCertificateById: (id: number) =>
    apiClient.get<ApiResponse<Certificate>>(`/api/certificates/${id}`),
};
