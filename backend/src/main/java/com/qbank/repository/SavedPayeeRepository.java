package com.qbank.repository;

import com.qbank.domain.SavedPayee;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SavedPayeeRepository extends JpaRepository<SavedPayee, UUID> {

    List<SavedPayee> findByAccountIdAndClientIdAndIsDeletedFalse(UUID accountId, UUID clientId);

    Optional<SavedPayee> findByIdAndClientId(UUID id, UUID clientId);
}
