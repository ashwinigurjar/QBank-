package com.qbank.repository;

import com.qbank.domain.Beneficiary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BeneficiaryRepository extends JpaRepository<Beneficiary, UUID> {
    List<Beneficiary> findByAccountIdAndClientId(UUID accountId, UUID clientId);
    Optional<Beneficiary> findByIdAndClientId(UUID id, UUID clientId);
}
