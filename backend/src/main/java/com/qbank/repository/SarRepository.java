package com.qbank.repository;

import com.qbank.domain.Sar;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface SarRepository extends JpaRepository<Sar, UUID> {

    Page<Sar> findByClientId(UUID clientId, Pageable pageable);

    Page<Sar> findByClientIdAndStatus(UUID clientId, String status, Pageable pageable);

    Optional<Sar> findByIdAndClientId(UUID id, UUID clientId);

    long countByClientIdAndStatus(UUID clientId, String status);
}
