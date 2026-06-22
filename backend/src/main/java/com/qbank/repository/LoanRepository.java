package com.qbank.repository;

import com.qbank.domain.Loan;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LoanRepository extends JpaRepository<Loan, UUID> {
    List<Loan> findByClientId(UUID clientId);
    Optional<Loan> findByIdAndClientId(UUID id, UUID clientId);
    Page<Loan> findByStatus(String status, Pageable pageable);
    long countByCreatedAtAfter(Instant after);
}
