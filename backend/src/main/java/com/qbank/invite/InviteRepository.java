package com.qbank.invite;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InviteRepository extends JpaRepository<Invite, UUID> {
    Optional<Invite> findByToken(String token);
    List<Invite> findByAccountId(UUID accountId);
    List<Invite> findByAccountIdAndAcceptedAtIsNull(UUID accountId);
}
