package com.qbank.repository;

import com.qbank.domain.CurrencyAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CurrencyAccountRepository extends JpaRepository<CurrencyAccount, UUID> {
    List<CurrencyAccount> findByAccountId(UUID accountId);
    List<CurrencyAccount> findByClientId(UUID clientId);
    List<CurrencyAccount> findByAccountIdAndClientId(UUID accountId, UUID clientId);
    Optional<CurrencyAccount> findByIdAndClientId(UUID id, UUID clientId);
    Optional<CurrencyAccount> findByAccountIdAndCurrencyAndClientId(UUID accountId, String currency, UUID clientId);
}
