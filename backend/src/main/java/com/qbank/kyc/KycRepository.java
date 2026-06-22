package com.qbank.kyc;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface KycRepository extends JpaRepository<KycRecord, UUID> {
    Optional<KycRecord> findByAccountId(UUID accountId);
    Optional<KycRecord> findByAccountIdAndClientId(UUID accountId, String clientId);
}
