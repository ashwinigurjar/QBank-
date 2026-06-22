package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "transactions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID clientId;

    private UUID currencyAccountId;

    private UUID debitCurrencyAccountId;

    private UUID creditCurrencyAccountId;

    @Column
    private String type; // transfer, internal_transfer, exchange, top_up, loan_disbursement, loan_repayment

    @Column(nullable = false)
    private String status; // pending, completed, failed, reversed

    @Column(nullable = false, precision = 19, scale = 4)
    private BigDecimal amount;

    @Column(length = 3)
    private String currency;

    private BigDecimal fxRate;

    private String description;

    private String reference;

    private String category;

    private UUID beneficiaryId;

    @CreationTimestamp
    private Instant createdAt;
}
