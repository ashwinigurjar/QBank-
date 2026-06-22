package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "kyc_applications",
    uniqueConstraints = @UniqueConstraint(name = "uk_kyc_client_reference", columnNames = {"client_id", "reference"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KycApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Column(name = "account_id", nullable = false)
    private UUID accountId;

    @Column(name = "reviewed_by")
    private UUID reviewedBy;

    @Column(name = "reference", nullable = false, length = 20)
    private String reference;

    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private String status = "pending";

    @Column(name = "risk_score")
    private Short riskScore;

    @Column(name = "admin_note", columnDefinition = "TEXT")
    private String adminNote;

    @Column(name = "is_pep", nullable = false)
    @Builder.Default
    private boolean isPep = false;

    @Column(name = "income_source", length = 100)
    private String incomeSource;

    @Column(name = "is_sanctioned", nullable = false)
    @Builder.Default
    private boolean isSanctioned = false;

    @Column(name = "submitted_at", nullable = false)
    private Instant submittedAt;

    @Column(name = "decided_at")
    private Instant decidedAt;
}
