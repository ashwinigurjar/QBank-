package com.qbank.service;

import com.qbank.domain.Notification;
import com.qbank.domain.NotificationPreferences;
import com.qbank.dto.notification.NotificationPreferencesRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.NotificationPreferencesRepository;
import com.qbank.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationPreferencesRepository preferencesRepository;

    public List<Notification> getNotifications(UUID clientId, boolean unreadOnly) {
        if (unreadOnly) {
            return notificationRepository.findByClientIdAndReadFalseOrderByCreatedAtDesc(clientId);
        }
        return notificationRepository.findByClientIdOrderByCreatedAtDesc(clientId);
    }

    @Transactional
    public Notification markAsRead(UUID notificationId, UUID clientId) {
        Notification notification = notificationRepository.findByIdAndClientId(notificationId, clientId)
            .orElseThrow(() -> new QBankException("Notification not found", HttpStatus.NOT_FOUND));
        notification.setRead(true);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(UUID clientId) {
        List<Notification> unread = notificationRepository
            .findByClientIdAndReadFalseOrderByCreatedAtDesc(clientId);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }

    @Transactional
    public void deleteNotification(UUID notificationId, UUID clientId) {
        Notification notification = notificationRepository.findByIdAndClientId(notificationId, clientId)
            .orElseThrow(() -> new QBankException("Notification not found", HttpStatus.NOT_FOUND));
        notificationRepository.delete(notification);
    }

    public NotificationPreferences getPreferences(UUID clientId) {
        return preferencesRepository.findByClientId(clientId)
            .orElseGet(() -> NotificationPreferences.builder()
                .clientId(clientId)
                .emailEnabled(true)
                .pushEnabled(true)
                .smsEnabled(false)
                .transactionAlerts(true)
                .marketingEmails(false)
                .build());
    }

    @Transactional
    public NotificationPreferences updatePreferences(NotificationPreferencesRequest request, UUID clientId) {
        NotificationPreferences prefs = preferencesRepository.findByClientId(clientId)
            .orElse(NotificationPreferences.builder().clientId(clientId).build());

        prefs.setEmailEnabled(request.isEmailEnabled());
        prefs.setPushEnabled(request.isPushEnabled());
        prefs.setSmsEnabled(request.isSmsEnabled());
        prefs.setTransactionAlerts(request.isTransactionAlerts());
        prefs.setMarketingEmails(request.isMarketingEmails());

        return preferencesRepository.save(prefs);
    }

    public long getUnreadCount(UUID clientId) {
        return notificationRepository.countByClientIdAndReadFalse(clientId);
    }

    @Transactional
    public Notification createNotification(UUID clientId, String type, String title, String message) {
        Notification notification = Notification.builder()
            .clientId(clientId)
            .type(type)
            .title(title)
            .message(message)
            .read(false)
            .build();
        return notificationRepository.save(notification);
    }
}
