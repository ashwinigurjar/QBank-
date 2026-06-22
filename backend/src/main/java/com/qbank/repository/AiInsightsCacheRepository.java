package com.qbank.repository;

import com.qbank.domain.AiInsightsCache;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface AiInsightsCacheRepository extends JpaRepository<AiInsightsCache, UUID> {
    Optional<AiInsightsCache> findTopByClientIdOrderByGeneratedAtDesc(UUID clientId);
}
