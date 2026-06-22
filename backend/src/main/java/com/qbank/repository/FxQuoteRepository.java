package com.qbank.repository;

import com.qbank.entity.FxQuote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface FxQuoteRepository extends JpaRepository<FxQuote, UUID> {
    Optional<FxQuote> findByIdAndClientId(UUID id, UUID clientId);
}
