package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "accounts")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "client_id", nullable = false)
    private UUID clientId; // bank UUID (FK to client_banks)

    @Column(name = "identity_id")
    private UUID identityId; // owner identity UUID

    @Column(name = "account_type")
    private String accountType; // individual, business

    @Column(name = "account_number")
    private String accountNumber;

    @Column(name = "country_of_residence")
    private String countryOfResidence;

    @Column(name = "native_currency")
    private String nativeCurrency;

    @Column(name = "customer_id")
    private String customerId;

    @Column(name = "status", nullable = false)
    @Builder.Default
    private String status = "pending_kyc";

    @Column(name = "alias")
    private String alias;

    @CreationTimestamp
    @Column(name = "created_at")
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;
}
