package com.qbank.repository;

import com.qbank.domain.ApprovalChainRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ApprovalChainRequestRepository extends JpaRepository<ApprovalChainRequest, UUID> {

    Page<ApprovalChainRequest> findByClientId(UUID clientId, Pageable pageable);

    Optional<ApprovalChainRequest> findByIdAndClientId(UUID id, UUID clientId);
}
