package com.qbank.repository;

import com.qbank.domain.KycApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface KycApplicationRepository extends JpaRepository<KycApplication, UUID>, JpaSpecificationExecutor<KycApplication> {

    Optional<KycApplication> findTopByAccountIdOrderBySubmittedAtDesc(UUID accountId);

    Optional<KycApplication> findByIdAndClientId(UUID id, UUID clientId);

    Page<KycApplication> findByClientIdAndStatus(UUID clientId, String status, Pageable pageable);

    long countByClientIdAndStatus(UUID clientId, String status);
}
