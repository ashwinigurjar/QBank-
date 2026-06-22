package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "clients")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    private String phone;

    private LocalDate dateOfBirth;

    private String nationality;

    private String residenceCountry;

    private String address;

    private String city;

    private String country;

    private String postalCode;

    private String occupation;

    private String employmentType;

    private String maritalStatus;

    @Column(nullable = false)
    @Builder.Default
    private String role = "client";

    @Column(nullable = false)
    @Builder.Default
    private String status = "active"; // active, suspended, closed

    @Column(nullable = false)
    @Builder.Default
    private String kycStatus = "pending"; // pending, in_review, verified, rejected

    private String pinHash;

    private String avatarRef;

    @CreationTimestamp
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;
}
