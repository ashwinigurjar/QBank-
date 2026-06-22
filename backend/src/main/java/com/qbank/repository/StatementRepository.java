package com.qbank.repository;

import com.qbank.domain.Statement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface StatementRepository extends JpaRepository<Statement, UUID> {
    List<Statement> findByClientId(UUID clientId);
    List<Statement> findByCurrencyAccountIdAndClientId(UUID currencyAccountId, UUID clientId);
    Optional<Statement> findByIdAndClientId(UUID id, UUID clientId);
}
