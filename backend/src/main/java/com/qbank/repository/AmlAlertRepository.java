package com.qbank.repository;

import com.qbank.domain.AmlAlert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface AmlAlertRepository extends JpaRepository<AmlAlert, UUID> {

    Page<AmlAlert> findByClientId(UUID clientId, Pageable pageable);

    Page<AmlAlert> findByClientIdAndStatus(UUID clientId, String status, Pageable pageable);

    Page<AmlAlert> findByClientIdAndSeverity(UUID clientId, String severity, Pageable pageable);

    Page<AmlAlert> findByClientIdAndSeverityAndStatus(UUID clientId, String severity, String status, Pageable pageable);

    Optional<AmlAlert> findByIdAndClientId(UUID id, UUID clientId);

    long countByClientIdAndStatus(UUID clientId, String status);
}
