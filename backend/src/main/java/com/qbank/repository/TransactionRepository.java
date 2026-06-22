package com.qbank.repository;

import com.qbank.domain.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, UUID> {
    Page<Transaction> findByCurrencyAccountIdAndClientId(UUID currencyAccountId, UUID clientId, Pageable pageable);
    Optional<Transaction> findByIdAndClientId(UUID id, UUID clientId);
    Page<Transaction> findByStatus(String status, Pageable pageable);
    long countByCreatedAtAfter(Instant after);

    List<Transaction> findByDebitCurrencyAccountIdInAndCreatedAtAfter(
        List<UUID> currencyAccountIds, Instant after);

    List<Transaction> findByCurrencyAccountIdAndCreatedAtBetween(
        UUID currencyAccountId, Instant from, Instant to);

    Page<Transaction> findByCurrencyAccountIdInOrderByCreatedAtDesc(
        List<UUID> currencyAccountIds, Pageable pageable);
}
