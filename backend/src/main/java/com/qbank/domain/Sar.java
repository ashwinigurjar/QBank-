package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "sars",
    uniqueConstraints = @UniqueConstraint(name = "uk_sars_client_reference", columnNames = {"client_id", "reference"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Sar {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Column(name = "account_id", nullable = false)
    private UUID accountId;

    @Column(name = "reference", nullable = false, length = 30)
    private String reference;

    @Column(name = "activity_type", nullable = false, length = 100)
    private String activityType;

    @Column(name = "narrative", nullable = false, columnDefinition = "TEXT")
    private String narrative;

    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    private String status = "draft";

    @Column(name = "filed_by", nullable = false)
    private UUID filedBy;

    @CreationTimestamp
    @Column(name = "filed_at", nullable = false, updatable = false)
    private Instant filedAt;
}
