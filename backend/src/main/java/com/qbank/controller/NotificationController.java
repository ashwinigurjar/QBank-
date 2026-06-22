package com.qbank.controller;

import com.qbank.domain.Notification;
import com.qbank.domain.NotificationPreferences;
import com.qbank.dto.notification.NotificationPreferencesRequest;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getNotifications(
            @RequestParam(defaultValue = "false") boolean unreadOnly,
            @AuthenticationPrincipal CustomerUserDetails user) {
        List<Notification> notifications = notificationService.getNotifications(user.getClientId(), unreadOnly);
        return ResponseEntity.ok(Map.of("notifications", notifications));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(Map.of("count", notificationService.getUnreadCount(user.getClientId())));
    }

    @PutMapping("/{notificationId}/read")
    public ResponseEntity<Notification> markAsReadPut(
            @PathVariable UUID notificationId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(notificationService.markAsRead(notificationId, user.getClientId()));
    }

    @PostMapping("/{notificationId}/read")
    public ResponseEntity<Notification> markAsReadPost(
            @PathVariable UUID notificationId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(notificationService.markAsRead(notificationId, user.getClientId()));
    }

    @PutMapping("/read-all")
    public ResponseEntity<Map<String, Object>> markAllAsReadPut(
            @AuthenticationPrincipal CustomerUserDetails user) {
        notificationService.markAllAsRead(user.getClientId());
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }

    @PostMapping("/read-all")
    public ResponseEntity<Map<String, Object>> markAllAsReadPost(
            @AuthenticationPrincipal CustomerUserDetails user) {
        notificationService.markAllAsRead(user.getClientId());
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }

    @DeleteMapping("/{notificationId}")
    public ResponseEntity<Void> deleteNotification(
            @PathVariable UUID notificationId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        notificationService.deleteNotification(notificationId, user.getClientId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/preferences")
    public ResponseEntity<NotificationPreferences> getPreferences(
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(notificationService.getPreferences(user.getClientId()));
    }

    @PutMapping("/preferences")
    public ResponseEntity<NotificationPreferences> updatePreferences(
            @Valid @RequestBody NotificationPreferencesRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(notificationService.updatePreferences(request, user.getClientId()));
    }
}
