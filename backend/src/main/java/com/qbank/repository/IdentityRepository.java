package com.qbank.repository;

import com.qbank.domain.Identity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface IdentityRepository extends JpaRepository<Identity, UUID> {

    Optional<Identity> findByClientIdAndEmail(UUID clientId, String email);

    boolean existsByClientIdAndEmail(UUID clientId, String email);
}
