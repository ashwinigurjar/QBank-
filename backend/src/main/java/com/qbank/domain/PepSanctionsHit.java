package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "pep_sanctions_hits")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PepSanctionsHit {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Column(name = "account_id")
    private UUID accountId;

    @Column(name = "application_id")
    private UUID applicationId;

    @Column(name = "hit_type", nullable = false, length = 30)
    private String hitType;

    @Column(name = "detail", nullable = false, columnDefinition = "TEXT")
    private String detail;

    @Column(name = "confidence", nullable = false, precision = 5, scale = 2)
    private BigDecimal confidence;

    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private String status = "reviewing";

    @Column(name = "cleared_by")
    private UUID clearedBy;

    @CreationTimestamp
    @Column(name = "detected_at", nullable = false, updatable = false)
    private Instant detectedAt;
}
