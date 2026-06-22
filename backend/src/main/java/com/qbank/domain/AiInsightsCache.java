package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ai_insights_cache")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiInsightsCache {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID clientId;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String insights;

    @Column(nullable = false)
    private Instant generatedAt;
}
