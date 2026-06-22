package com.qbank.repository;

import com.qbank.domain.StandingOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface StandingOrderRepository extends JpaRepository<StandingOrder, UUID> {

    List<StandingOrder> findByAccountIdAndClientId(UUID accountId, UUID clientId);

    Optional<StandingOrder> findByIdAndClientId(UUID id, UUID clientId);

    List<StandingOrder> findByStatusAndNextExecutionAtBefore(String status, Instant dateTime);
}
