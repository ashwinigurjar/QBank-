package com.qbank.repository;

import com.qbank.domain.ApprovalChainStep;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ApprovalChainStepRepository extends JpaRepository<ApprovalChainStep, UUID> {

    List<ApprovalChainStep> findByRequestIdOrderByLevelAsc(UUID requestId);
}
