package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "approval_chain_requests",
    uniqueConstraints = @UniqueConstraint(name = "uk_approval_chain_requests_client_ref", columnNames = {"client_id", "reference"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApprovalChainRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Column(name = "reference", nullable = false, length = 20)
    private String reference;

    @Column(name = "type", nullable = false, length = 50)
    private String type;

    @JdbcTypeCode(SqlTypes.ARRAY)
    @Column(name = "chain", nullable = false, columnDefinition = "smallint[]")
    private Short[] chain;

    @Column(name = "current_stage", nullable = false)
    private Short currentStage;

    @Column(name = "raised_by", nullable = false)
    private UUID raisedBy;

    @Column(name = "target_entity_id", nullable = false, length = 255)
    private String targetEntityId;

    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private String status = "in_progress";

    @CreationTimestamp
    @Column(name = "raised_at", nullable = false, updatable = false)
    private Instant raisedAt;
}
