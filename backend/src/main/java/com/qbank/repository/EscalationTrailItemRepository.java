package com.qbank.repository;

import com.qbank.domain.EscalationTrailItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface EscalationTrailItemRepository extends JpaRepository<EscalationTrailItem, UUID> {

    List<EscalationTrailItem> findByEscalationIdOrderByCreatedAtAsc(UUID escalationId);
}
