package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "escalations",
    uniqueConstraints = @UniqueConstraint(name = "uk_escalations_client_reference", columnNames = {"client_id", "reference"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Escalation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Column(name = "reference", nullable = false, length = 20)
    private String reference;

    @Column(name = "raised_by", nullable = false)
    private UUID raisedBy;

    @Column(name = "target_role", nullable = false, length = 20)
    private String targetRole;

    @Column(name = "target_level", nullable = false)
    private Short targetLevel;

    @Column(name = "action_requested", nullable = false, length = 200)
    private String actionRequested;

    @Column(name = "target_entity_id", nullable = false, length = 255)
    private String targetEntityId;

    @Column(name = "reason", nullable = false, columnDefinition = "TEXT")
    private String reason;

    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private String status = "pending";

    @CreationTimestamp
    @Column(name = "raised_at", nullable = false, updatable = false)
    private Instant raisedAt;
}
