package com.qbank.domain;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "approval_chain_steps")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApprovalChainStep {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Column(name = "request_id", nullable = false)
    private UUID requestId;

    @Column(name = "level", nullable = false)
    private Short level;

    @Column(name = "actor_id", nullable = false)
    private UUID actorId;

    @Column(name = "decision", nullable = false, length = 20)
    private String decision;

    @Column(name = "note", columnDefinition = "TEXT")
    private String note;

    @Column(name = "decided_at", nullable = false)
    private Instant decidedAt;
}
