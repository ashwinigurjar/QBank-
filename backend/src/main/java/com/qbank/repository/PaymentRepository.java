package com.qbank.repository;

import com.qbank.domain.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    Page<Payment> findByAccountIdAndClientIdOrderByInitiatedAtDesc(UUID accountId, UUID clientId, Pageable pageable);

    Optional<Payment> findByIdAndClientId(UUID id, UUID clientId);

    List<Payment> findByAccountIdAndInitiatedAtAfter(UUID accountId, Instant after);

    Page<Payment> findByAccountIdOrderByInitiatedAtDesc(UUID accountId, Pageable pageable);

    Optional<Payment> findByIdAndAccountId(UUID id, UUID accountId);
}
