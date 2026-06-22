package com.qbank.repository;

import com.qbank.domain.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.UUID;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, UUID> {

    Page<AuditLog> findByClientIdOrderByCreatedAtDesc(UUID clientId, Pageable pageable);

    Page<AuditLog> findByClientIdAndAdminId(UUID clientId, UUID adminId, Pageable pageable);

    Page<AuditLog> findByClientIdAndActionType(UUID clientId, String actionType, Pageable pageable);

    Page<AuditLog> findByClientIdAndCreatedAtBetween(UUID clientId, Instant from, Instant to, Pageable pageable);

    Page<AuditLog> findByTargetTypeOrderByCreatedAtDesc(String targetType, Pageable pageable);

    Page<AuditLog> findByClientId(UUID clientId, Pageable pageable);
}
