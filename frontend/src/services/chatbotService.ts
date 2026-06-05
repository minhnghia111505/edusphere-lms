import apiClient from "@/lib/apiClient";
import { ApiResponse, ChatResponse, ChatMessage } from "@/types";

export const chatbotService = {
  sendMessage: (message: string, sessionId?: string) =>
    apiClient.post<ApiResponse<ChatResponse>>("/api/chatbot/message", {
      message,
      sessionId: sessionId || null,
    }),

  getChatHistory: (sessionId: string) =>
    apiClient.get<ApiResponse<ChatMessage[]>>(`/api/chatbot/history/${sessionId}`),

  summarizeLesson: (content: string) =>
    apiClient.post<ApiResponse<ChatResponse>>("/api/chatbot/summarize", { content }),
};
