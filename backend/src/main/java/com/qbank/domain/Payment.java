package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "payments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Column(name = "account_id", nullable = false)
    private UUID accountId;

    @Column(name = "from_currency_account_id", nullable = false)
    private UUID fromCurrencyAccountId;

    @Column(name = "saved_payee_id")
    private UUID savedPayeeId;

    @Column(name = "amount", nullable = false, precision = 18, scale = 4)
    private BigDecimal amount;

    @Column(name = "recipient_currency", nullable = false, length = 3)
    private String recipientCurrency;

    @Column(name = "payment_rail", nullable = false, length = 20)
    private String paymentRail;

    @Column(name = "reference", length = 255)
    private String reference;

    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private String status = "intent";

    @Column(name = "payment_reference", length = 20)
    private String paymentReference;

    @CreationTimestamp
    @Column(name = "initiated_at", nullable = false, updatable = false)
    private Instant initiatedAt;
}
