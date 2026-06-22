package com.qbank.repository;

import com.qbank.domain.PaymentLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PaymentLinkRepository extends JpaRepository<PaymentLink, UUID> {

    List<PaymentLink> findByAccountIdAndClientId(UUID accountId, UUID clientId);

    Optional<PaymentLink> findByIdAndClientId(UUID id, UUID clientId);

    Optional<PaymentLink> findByToken(String token);
}
