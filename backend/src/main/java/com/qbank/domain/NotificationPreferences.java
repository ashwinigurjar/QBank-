package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "notification_preferences")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationPreferences {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private UUID clientId;

    @Builder.Default
    private boolean emailEnabled = true;

    @Builder.Default
    private boolean pushEnabled = true;

    @Builder.Default
    private boolean smsEnabled = false;

    @Builder.Default
    private boolean transactionAlerts = true;

    @Builder.Default
    private boolean marketingEmails = false;

    @UpdateTimestamp
    private Instant updatedAt;
}
