package com.qbank.repository;

import com.qbank.entity.SanctionCheck;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface SanctionCheckRepository extends JpaRepository<SanctionCheck, UUID> {
    Page<SanctionCheck> findByClientIdOrderByCreatedAtDesc(UUID clientId, Pageable pageable);
}
