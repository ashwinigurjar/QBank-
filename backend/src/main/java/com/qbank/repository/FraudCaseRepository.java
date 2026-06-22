package com.qbank.repository;

import com.qbank.domain.FraudCase;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface FraudCaseRepository extends JpaRepository<FraudCase, UUID> {

    Page<FraudCase> findByClientId(UUID clientId, Pageable pageable);

    Page<FraudCase> findByClientIdAndStatus(UUID clientId, String status, Pageable pageable);

    Optional<FraudCase> findByIdAndClientId(UUID id, UUID clientId);

    long countByClientIdAndStatus(UUID clientId, String status);
}
