package com.qbank.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "sanction_checks")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SanctionCheck {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private UUID clientId;

    @Column(nullable = false)
    private String name;

    private String country;

    @Column(nullable = false)
    private String result;

    @Builder.Default
    private boolean flagged = false;

    @CreationTimestamp
    private Instant createdAt;
}
