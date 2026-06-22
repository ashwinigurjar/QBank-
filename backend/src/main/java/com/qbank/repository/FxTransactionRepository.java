package com.qbank.repository;

import com.qbank.domain.FxTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface FxTransactionRepository extends JpaRepository<FxTransaction, UUID> {

    Page<FxTransaction> findByAccountIdAndClientIdOrderByExecutedAtDesc(UUID accountId, UUID clientId, Pageable pageable);
}
