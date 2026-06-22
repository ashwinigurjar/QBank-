package com.qbank.repository;

import com.qbank.entity.FxConversion;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface FxConversionRepository extends JpaRepository<FxConversion, UUID> {
    Page<FxConversion> findByClientIdOrderByCreatedAtDesc(UUID clientId, Pageable pageable);
}
