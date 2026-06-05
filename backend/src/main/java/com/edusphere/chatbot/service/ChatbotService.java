package com.edusphere.chatbot.service;

import com.edusphere.auth.entity.User;
import com.edusphere.chatbot.dto.request.ChatRequest;
import com.edusphere.chatbot.dto.response.ChatResponse;
import com.edusphere.chatbot.entity.ChatMessage;
import com.edusphere.chatbot.repository.ChatMessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Chatbot service — integrates with Google Gemini API.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ChatbotService {

    private final ChatMessageRepository chatMessageRepository;
    private final RestTemplate restTemplate;

    @Value("${gemini.api-key}")
    private String geminiApiKey;

    @Value("${gemini.model:gemini-1.5-flash}")
    private String model;

    @Value("${gemini.max-tokens:2048}")
    private int maxTokens;

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s";

    private static final String SYSTEM_PROMPT =
            "You are EduBot, a helpful AI assistant for EduSphere — an online learning platform. " +
            "Your role is to help students understand course content, answer questions about lessons, " +
            "explain concepts clearly, and guide them through their learning journey. " +
            "Be concise, friendly, and educational.";

    // ===== Send a message =====

    @Transactional
    public ChatResponse chat(ChatRequest request, User user) {
        // Generate or reuse session
        String sessionId = (request.getSessionId() != null && !request.getSessionId().isBlank())
                ? request.getSessionId()
                : UUID.randomUUID().toString();

        // Save user message
        saveChatMessage(user, sessionId, ChatMessage.MessageRole.USER, request.getMessage());

        // Build conversation history for context
        List<ChatMessage> history = chatMessageRepository
                .findTop20ByUserIdAndSessionIdOrderByCreatedAtDesc(user.getId(), sessionId);

        // Call Gemini API
        String aiResponse = callGeminiApi(request.getMessage(), history);

        // Save AI response
        ChatMessage saved = saveChatMessage(user, sessionId, ChatMessage.MessageRole.ASSISTANT, aiResponse);

        return ChatResponse.builder()
                .sessionId(sessionId)
                .message(aiResponse)
                .role("ASSISTANT")
                .createdAt(saved.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME))
                .build();
    }

    // ===== Summarize lesson content =====

    @Transactional
    public ChatResponse summarizeLesson(String lessonContent, User user) {
        String prompt = "Please provide a clear, concise summary of the following lesson content. " +
                        "Include the key points, main concepts, and any important takeaways:\n\n" +
                        lessonContent;

        String sessionId = "summary-" + UUID.randomUUID();
        saveChatMessage(user, sessionId, ChatMessage.MessageRole.USER, prompt);

        String summary = callGeminiApi(prompt, List.of());
        ChatMessage saved = saveChatMessage(user, sessionId, ChatMessage.MessageRole.ASSISTANT, summary);

        return ChatResponse.builder()
                .sessionId(sessionId)
                .message(summary)
                .role("ASSISTANT")
                .createdAt(saved.getCreatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME))
                .build();
    }

    // ===== Get chat history =====

    public List<ChatMessage> getChatHistory(String sessionId, User user) {
        return chatMessageRepository.findByUserIdAndSessionIdOrderByCreatedAtAsc(user.getId(), sessionId);
    }

    // ===== Private helpers =====

    private String callGeminiApi(String userMessage, List<ChatMessage> history) {
        try {
            String url = String.format(GEMINI_URL, model, geminiApiKey);

            // Build contents array (conversation history)
            var contents = new java.util.ArrayList<>();

            // Add system instruction as first user message
            contents.add(Map.of(
                    "role", "user",
                    "parts", List.of(Map.of("text", SYSTEM_PROMPT))
            ));
            contents.add(Map.of(
                    "role", "model",
                    "parts", List.of(Map.of("text", "Understood! I'm EduBot, ready to help you learn."))
            ));

            // Add conversation history (in reverse since we fetched DESC)
            for (int i = history.size() - 1; i >= 0; i--) {
                ChatMessage msg = history.get(i);
                String role = msg.getRole() == ChatMessage.MessageRole.USER ? "user" : "model";
                contents.add(Map.of(
                        "role", role,
                        "parts", List.of(Map.of("text", msg.getContent()))
                ));
            }

            // Add current user message
            contents.add(Map.of(
                    "role", "user",
                    "parts", List.of(Map.of("text", userMessage))
            ));

            Map<String, Object> requestBody = Map.of(
                    "contents", contents,
                    "generationConfig", Map.of(
                            "maxOutputTokens", maxTokens,
                            "temperature", 0.7
                    )
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            @SuppressWarnings("unchecked")
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                @SuppressWarnings("unchecked")
                var candidates = (List<Map<String, Object>>) response.getBody().get("candidates");
                if (candidates != null && !candidates.isEmpty()) {
                    @SuppressWarnings("unchecked")
                    var content = (Map<String, Object>) candidates.get(0).get("content");
                    @SuppressWarnings("unchecked")
                    var parts = (List<Map<String, Object>>) content.get("parts");
                    return (String) parts.get(0).get("text");
                }
            }

            return "I'm sorry, I couldn't generate a response. Please try again.";

        } catch (Exception e) {
            log.error("Gemini API call failed: {}", e.getMessage());
            return "I'm experiencing technical difficulties. Please try again later.";
        }
    }

    private ChatMessage saveChatMessage(User user, String sessionId,
                                         ChatMessage.MessageRole role, String content) {
        ChatMessage message = ChatMessage.builder()
                .user(user)
                .sessionId(sessionId)
                .role(role)
                .content(content)
                .build();
        return chatMessageRepository.save(message);
    }
}
