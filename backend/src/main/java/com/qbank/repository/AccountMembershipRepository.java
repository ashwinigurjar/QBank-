package com.qbank.repository;

import com.qbank.domain.AccountMembership;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AccountMembershipRepository extends JpaRepository<AccountMembership, UUID> {

    List<AccountMembership> findByClientIdAndIdentityId(UUID clientId, UUID identityId);

    List<AccountMembership> findByClientIdAndAccountId(UUID clientId, UUID accountId);

    Optional<AccountMembership> findByClientIdAndIdentityIdAndAccountId(UUID clientId, UUID identityId, UUID accountId);

    boolean existsByClientIdAndIdentityIdAndAccountId(UUID clientId, UUID identityId, UUID accountId);

    List<AccountMembership> findByClientIdAndAccountIdAndStatus(UUID clientId, UUID accountId, String status);

    void deleteByIdentityIdAndClientId(UUID identityId, UUID clientId);

    Optional<AccountMembership> findByAccountIdAndIdentityId(UUID accountId, UUID identityId);
}
