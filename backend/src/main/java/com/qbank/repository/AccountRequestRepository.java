package com.qbank.repository;

import com.qbank.domain.AccountRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AccountRequestRepository extends JpaRepository<AccountRequest, UUID> {

    List<AccountRequest> findByAccountIdAndClientId(UUID accountId, UUID clientId);

    Page<AccountRequest> findByClientId(UUID clientId, Pageable pageable);

    Page<AccountRequest> findByClientIdAndStatus(UUID clientId, String status, Pageable pageable);

    Optional<AccountRequest> findByIdAndClientId(UUID id, UUID clientId);

    long countByClientIdAndStatus(UUID clientId, String status);
}
