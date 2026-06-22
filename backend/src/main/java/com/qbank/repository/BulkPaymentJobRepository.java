package com.qbank.repository;

import com.qbank.entity.BulkPaymentJob;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface BulkPaymentJobRepository extends JpaRepository<BulkPaymentJob, UUID> {
    Optional<BulkPaymentJob> findByIdAndClientId(UUID id, UUID clientId);
}
