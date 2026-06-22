package com.qbank.repository;

import com.qbank.domain.StatementRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface StatementRequestRepository extends JpaRepository<StatementRequest, UUID> {
    List<StatementRequest> findByClientIdAndStatus(UUID clientId, String status);
}
