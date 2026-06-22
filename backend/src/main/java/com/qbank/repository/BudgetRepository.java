package com.qbank.repository;

import com.qbank.domain.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, UUID> {
    List<Budget> findByClientId(UUID clientId);
    Optional<Budget> findByIdAndClientId(UUID id, UUID clientId);
}
