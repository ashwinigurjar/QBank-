package com.qbank.dto.notification;

import lombok.Data;

@Data
public class NotificationPreferencesRequest {
    private boolean emailEnabled;
    private boolean pushEnabled;
    private boolean smsEnabled;
    private boolean transactionAlerts;
    private boolean marketingEmails;
}
