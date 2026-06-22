package com.qbank.webhook;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "webhook_events", indexes = {
    @Index(name = "idx_webhook_events_client_id", columnList = "clientId"),
    @Index(name = "idx_webhook_events_status", columnList = "status")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WebhookEvent {

    @Id
    private UUID id;

    @Column(nullable = false)
    private String clientId;

    @Column(nullable = false)
    private String eventType; // transaction.created | kyc.approved | card.issued | etc.

    @Column(nullable = false, columnDefinition = "TEXT")
    private String payload;

    @Column(nullable = false)
    @Builder.Default
    private String status = "pending"; // pending | delivered | failed

    private Integer attemptCount;
    private String lastError;
    private Instant lastAttemptAt;
    private Instant deliveredAt;

    @CreationTimestamp
    private Instant createdAt;
}
