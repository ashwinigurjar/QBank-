package com.qbank.repository;

import com.qbank.domain.Escalation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface EscalationRepository extends JpaRepository<Escalation, UUID> {

    Page<Escalation> findByClientIdAndTargetRoleAndTargetLevel(UUID clientId, String targetRole, Short targetLevel, Pageable pageable);

    Page<Escalation> findByClientIdAndRaisedBy(UUID clientId, UUID raisedBy, Pageable pageable);

    Optional<Escalation> findByIdAndClientId(UUID id, UUID clientId);
}
