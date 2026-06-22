package com.qbank.repository;

import com.qbank.domain.Account;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AccountRepository extends JpaRepository<Account, UUID> {
    List<Account> findByClientId(UUID clientId);
    List<Account> findByIdentityId(UUID identityId);
    Optional<Account> findByIdAndClientId(UUID id, UUID clientId);
    Optional<Account> findByIdAndIdentityId(UUID id, UUID identityId);
    long countByStatus(String status);
}
