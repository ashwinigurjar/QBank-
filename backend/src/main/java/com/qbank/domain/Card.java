package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "cards")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Card {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID accountId;

    @Column(nullable = false)
    private UUID clientId;

    @Column(nullable = false)
    private UUID currencyAccountId;

    @Column(nullable = false)
    private String cardType; // virtual, physical

    @Column(nullable = false)
    private String cardNetwork; // visa, mastercard

    @Column(nullable = false)
    private String maskedNumber;

    private String cardholderName;

    private LocalDate expiryDate;

    @Column(nullable = false)
    @Builder.Default
    private String status = "active"; // active, frozen, cancelled

    private String pinHash;

    @Builder.Default
    private BigDecimal dailyLimit = new BigDecimal("5000.00");

    @Builder.Default
    private BigDecimal monthlyLimit = new BigDecimal("50000.00");

    private String alias;

    @CreationTimestamp
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;
}
