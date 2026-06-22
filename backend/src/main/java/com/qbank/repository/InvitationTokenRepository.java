package com.qbank.repository;

import com.qbank.domain.InvitationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InvitationTokenRepository extends JpaRepository<InvitationToken, UUID> {

    Optional<InvitationToken> findByTokenHash(String tokenHash);

    List<InvitationToken> findByClientIdAndAccountIdAndUsedAtIsNull(UUID clientId, UUID accountId);
}
