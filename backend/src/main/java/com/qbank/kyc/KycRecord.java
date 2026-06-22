package com.qbank.kyc;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "kyc_records", indexes = {
    @Index(name = "idx_kyc_account_id", columnList = "accountId", unique = true)
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KycRecord {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true)
    private UUID accountId;

    @Column(nullable = false)
    private String clientId;

    @Column(nullable = false)
    @Builder.Default
    private String status = "not_started"; // not_started | pending | approved | rejected

    // Personal info
    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    private String nationality;

    // Address
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String postalCode;
    private String country;

    // Identity document
    private String documentType; // passport | national_id | drivers_license
    private String documentNumber;
    private LocalDate documentExpiryDate;
    private String documentFrontUrl;
    private String documentBackUrl;
    private String selfieUrl;

    // Employment / financial
    private String employmentStatus;
    private String employmentType; // Full-Time | Part-Time | Contract | Temporary | Intern
    private String maritalStatus;  // Single | Married | Divorced | Widowed | Domestic Partner
    private String sourceOfFunds;
    private String annualIncome;

    private String rejectionReason;
    private UUID reviewedByIdentityId;
    private Instant reviewedAt;

    @CreationTimestamp
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;
}
