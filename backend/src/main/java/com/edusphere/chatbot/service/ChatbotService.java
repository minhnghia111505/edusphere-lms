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

import jakarta.annotation.PostConstruct;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Chatbot service — integrates with Google Gemini API.
 * Supports automatic API key rotation on 429/503 errors.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ChatbotService {

    private final ChatMessageRepository chatMessageRepository;
    private final RestTemplate restTemplate;

    // API keys theo số thứ tự — chỉ cần copy key mới vào .env là xong!
    @Value("${gemini.api-key-1}")
    private String geminiApiKey1;

    @Value("${gemini.api-key-2:}")
    private String geminiApiKey2;

    @Value("${gemini.api-key-3:}")
    private String geminiApiKey3;

    @Value("${gemini.model:gemini-2.0-flash}")
    private String model;

    @Value("${gemini.max-tokens:2048}")
    private int maxTokens;

    // Danh sách key khả dụng (tự động lọc key rỗng)
    private List<String> apiKeys;

    private static final String GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s";

    private static final String SYSTEM_PROMPT = "You are EduBot, a helpful AI assistant for EduSphere — an online learning platform. "
            +
            "Your role is to help students understand course content, answer questions about lessons, " +
            "explain concepts clearly, and guide them through their learning journey. " +
            "Be concise, friendly, and educational.";

    @PostConstruct
    private void initApiKeys() {
        apiKeys = new ArrayList<>();
        // Chỉ thêm những key nào đã được điền vào .env (bỏ qua key rỗng)
        if (geminiApiKey1 != null && !geminiApiKey1.isBlank())
            apiKeys.add(geminiApiKey1);
        if (geminiApiKey2 != null && !geminiApiKey2.isBlank())
            apiKeys.add(geminiApiKey2);
        if (geminiApiKey3 != null && !geminiApiKey3.isBlank())
            apiKeys.add(geminiApiKey3);

        if (apiKeys.isEmpty()) {
            log.error("Không có Gemini API Key nào được cấu hình! Hãy kiểm tra file .env");
        } else {
            log.info("Gemini API key rotation sẵn sàng với {} key(s)", apiKeys.size());
        }
    }

    // ===== Send a message =====

    @Transactional
    public ChatResponse chat(ChatRequest request, User user) {
        String sessionId = (request.getSessionId() != null && !request.getSessionId().isBlank())
                ? request.getSessionId()
                : UUID.randomUUID().toString();

        saveChatMessage(user, sessionId, ChatMessage.MessageRole.USER, request.getMessage());

        List<ChatMessage> history = chatMessageRepository
                .findTop20ByUserIdAndSessionIdOrderByCreatedAtDesc(user.getId(), sessionId);

        String aiResponse = callGeminiApiWithRotation(request.getMessage(), history);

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

        String summary = callGeminiApiWithRotation(prompt, List.of());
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

    // ===== API Key Rotation Logic =====

    /**
     * Tries each API key in order. If a key hits 429 or 503, it automatically
     * falls back to the next available key.
     */
    private String callGeminiApiWithRotation(String userMessage, List<ChatMessage> history) {
        for (int i = 0; i < apiKeys.size(); i++) {
            String key = apiKeys.get(i);
            String keyLabel = "key-" + (i + 1);
            try {
                String result = callGeminiApi(userMessage, history, key);
                if (i > 0) {
                    log.info("Successfully used fallback {}", keyLabel);
                }
                return result;
            } catch (QuotaExceededException e) {
                log.warn("Quota exhausted on {} (429/503). Trying next key...", keyLabel);
                // Continue to next key
            }
        }
        log.error("All {} API key(s) exhausted or unavailable.", apiKeys.size());
        return "EduBot đang tạm thời không khả dụng do hết hạn mức API. Vui lòng thử lại sau vài phút!";
    }

    // ===== Core Gemini API Call =====

    private String callGeminiApi(String userMessage, List<ChatMessage> history, String apiKey)
            throws QuotaExceededException {
        try {
            String url = String.format(GEMINI_URL, model, apiKey);

            var contents = new java.util.ArrayList<>();
            contents.add(Map.of("role", "user",
                    "parts", List.of(Map.of("text", SYSTEM_PROMPT))));
            contents.add(Map.of("role", "model",
                    "parts", List.of(Map.of("text", "Understood! I'm EduBot, ready to help you learn."))));

            for (int i = history.size() - 1; i >= 0; i--) {
                ChatMessage msg = history.get(i);
                String role = msg.getRole() == ChatMessage.MessageRole.USER ? "user" : "model";
                contents.add(Map.of("role", role,
                        "parts", List.of(Map.of("text", msg.getContent()))));
            }

            contents.add(Map.of("role", "user",
                    "parts", List.of(Map.of("text", userMessage))));

            Map<String, Object> requestBody = Map.of(
                    "contents", contents,
                    "generationConfig", Map.of(
                            "maxOutputTokens", maxTokens,
                            "temperature", 0.7));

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
                    if (content != null) {
                        @SuppressWarnings("unchecked")
                        var parts = (List<Map<String, Object>>) content.get("parts");
                        if (parts != null && !parts.isEmpty()) {
                            return (String) parts.get(0).get("text");
                        }
                    }
                }
                log.warn("Gemini returned empty candidates. Full response: {}", response.getBody());
                return "Tôi không thể trả lời câu hỏi này. Vui lòng thử lại với nội dung khác.";
            }

            log.warn("Gemini returned non-2xx status: {}", response.getStatusCode());
            return "Không thể kết nối tới AI lúc này. Vui lòng thử lại sau.";

        } catch (org.springframework.web.client.HttpClientErrorException e) {
            int status = e.getStatusCode().value();
            if (status == 429) {
                log.warn("Gemini API rate limit exceeded: {}", e.getMessage());
                throw new QuotaExceededException("429 quota exceeded");
            }
            if (status == 400) {
                log.error("Gemini API bad request (model={}): {}", model, e.getResponseBodyAsString());
                return "Cấu hình chatbot có vấn đề. Vui lòng liên hệ quản trị viên.";
            }
            if (status == 403) {
                log.error("Gemini API 403 Forbidden — API key invalid or quota exceeded: {}", e.getMessage());
                throw new QuotaExceededException("403 forbidden / key invalid");
            }
            log.error("Gemini API HTTP error {}: {}", status, e.getResponseBodyAsString());
            return "Tôi gặp sự cố kỹ thuật. Vui lòng thử lại sau.";
        } catch (org.springframework.web.client.HttpServerErrorException e) {
            if (e.getStatusCode().value() == 503) {
                log.warn("Gemini API 503 unavailable: {}", e.getMessage());
                throw new QuotaExceededException("503 service unavailable");
            }
            log.error("Gemini API server error {}: {}", e.getStatusCode().value(), e.getMessage());
            return "Tôi gặp sự cố kỹ thuật. Vui lòng thử lại sau.";
        } catch (Exception e) {
            if (e instanceof QuotaExceededException qe)
                throw qe;
            log.error("Gemini API call failed [{}]: {}", e.getClass().getSimpleName(), e.getMessage());
            return "Tôi gặp sự cố kỹ thuật. Vui lòng thử lại sau.";
        }
    }

    // ===== Private helpers =====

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

    /** Internal signal to trigger fallback to next API key. */
    private static class QuotaExceededException extends Exception {
        QuotaExceededException(String msg) {
            super(msg);
        }
    }
}
