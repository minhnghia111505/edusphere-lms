package com.edusphere.notification.service;

import com.edusphere.auth.entity.User;
import com.edusphere.common.dto.PageResponse;
import com.edusphere.notification.entity.Notification;
import com.edusphere.notification.enums.NotificationType;
import com.edusphere.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Notification service — creates notifications and sends them via WebSocket.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Send a real-time notification to a user via WebSocket and persist it.
     */
    @Transactional
    public Notification sendNotification(User user, String title, String message,
                                          NotificationType type, Long referenceId,
                                          String referenceType) {
        // Persist to DB
        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .referenceId(referenceId)
                .referenceType(referenceType)
                .isRead(false)
                .build();

        Notification saved = notificationRepository.save(notification);

        // Push via WebSocket to the specific user
        messagingTemplate.convertAndSendToUser(
                user.getEmail(),                   // WebSocket principal
                "/queue/notifications",
                saved
        );

        log.info("Notification sent to {}: {}", user.getEmail(), title);
        return saved;
    }

    // ===== Get paginated notifications =====

    public PageResponse<Notification> getNotifications(Long userId, int page, int size) {
        var pageable = PageRequest.of(page, size);
        var pageResult = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return PageResponse.from(pageResult);
    }

    // ===== Unread count =====

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    // ===== Mark as read =====

    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (n.getUser().getId().equals(userId)) {
                n.setIsRead(true);
                notificationRepository.save(n);
            }
        });
    }

    // ===== Mark all as read =====

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsRead(userId);
    }
}
