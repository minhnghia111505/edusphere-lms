package com.edusphere.chatbot.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class ChatRequest {
    @NotBlank(message = "Message is required")
    private String message;

    private String sessionId;   // If null, a new session will be created
}
