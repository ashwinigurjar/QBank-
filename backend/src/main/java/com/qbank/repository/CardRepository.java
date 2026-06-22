package com.qbank.repository;

import com.qbank.domain.Card;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CardRepository extends JpaRepository<Card, UUID> {
    List<Card> findByAccountIdAndClientId(UUID accountId, UUID clientId);
    List<Card> findByClientId(UUID clientId);
    Optional<Card> findByIdAndClientId(UUID id, UUID clientId);
}
