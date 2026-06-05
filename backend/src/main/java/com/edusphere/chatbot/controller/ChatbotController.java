package com.edusphere.chatbot.controller;

import com.edusphere.auth.entity.User;
import com.edusphere.chatbot.dto.request.ChatRequest;
import com.edusphere.chatbot.dto.response.ChatResponse;
import com.edusphere.chatbot.entity.ChatMessage;
import com.edusphere.chatbot.service.ChatbotService;
import com.edusphere.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
@Tag(name = "AI Chatbot", description = "Gemini AI chatbot endpoints")
public class ChatbotController {

    private final ChatbotService chatbotService;

    @PostMapping("/message")
    @Operation(summary = "Send a message to the AI chatbot")
    public ResponseEntity<ApiResponse<ChatResponse>> sendMessage(
            @Valid @RequestBody ChatRequest request,
            @AuthenticationPrincipal User currentUser) {

        ChatResponse response = chatbotService.chat(request, currentUser);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/history/{sessionId}")
    @Operation(summary = "Get chat history for a session")
    public ResponseEntity<ApiResponse<List<ChatMessage>>> getChatHistory(
            @PathVariable String sessionId,
            @AuthenticationPrincipal User currentUser) {

        List<ChatMessage> history = chatbotService.getChatHistory(sessionId, currentUser);
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @PostMapping("/summarize")
    @Operation(summary = "Summarize lesson content using AI")
    public ResponseEntity<ApiResponse<ChatResponse>> summarizeLesson(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User currentUser) {

        String content = body.get("content");
        ChatResponse summary = chatbotService.summarizeLesson(content, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Summary generated", summary));
    }
}
