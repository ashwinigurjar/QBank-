package com.qbank.invite;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "invites", indexes = {
    @Index(name = "idx_invites_token", columnList = "token", unique = true),
    @Index(name = "idx_invites_account_id", columnList = "accountId"),
    @Index(name = "idx_invites_email_client", columnList = "email, clientId")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Invite {

    @Id
    private UUID id;

    @Column(nullable = false, unique = true, length = 128)
    private String token;

    @Column(nullable = false)
    private String clientId;

    @Column(nullable = false)
    private UUID accountId;

    @Column(nullable = false)
    private UUID invitedByIdentityId;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    @Builder.Default
    private String role = "member";

    @Column(nullable = false)
    private Instant expiresAt;

    private Instant acceptedAt;

    @CreationTimestamp
    private Instant createdAt;
}
