package com.qbank.repository;

import com.qbank.domain.PepSanctionsHit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface PepSanctionsHitRepository extends JpaRepository<PepSanctionsHit, UUID> {

    Page<PepSanctionsHit> findByClientId(UUID clientId, Pageable pageable);

    Page<PepSanctionsHit> findByClientIdAndStatus(UUID clientId, String status, Pageable pageable);

    Page<PepSanctionsHit> findByClientIdAndHitType(UUID clientId, String hitType, Pageable pageable);

    Optional<PepSanctionsHit> findByIdAndClientId(UUID id, UUID clientId);
}
