package com.edusphere.chatbot.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter @Builder
public class ChatResponse {
    private String sessionId;
    private String message;         // AI response
    private String role;            // ASSISTANT
    private String createdAt;
}
