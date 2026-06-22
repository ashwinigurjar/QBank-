package com.qbank.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "bulk_payment_jobs")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BulkPaymentJob {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID clientId;

    @Column(nullable = false)
    private UUID accountId;

    @Column(nullable = false)
    @Builder.Default
    private String status = "queued";

    @Builder.Default
    private int totalRows = 0;

    @Builder.Default
    private int processedRows = 0;

    @Builder.Default
    private int successRows = 0;

    @Builder.Default
    private int failedRows = 0;

    @Column(columnDefinition = "TEXT")
    private String errorSummary;

    @CreationTimestamp
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;
}
