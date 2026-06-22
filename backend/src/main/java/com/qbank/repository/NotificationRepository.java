package com.qbank.repository;

import com.qbank.domain.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {
    List<Notification> findByClientIdOrderByCreatedAtDesc(UUID clientId);
    List<Notification> findByClientIdAndReadFalseOrderByCreatedAtDesc(UUID clientId);
    Optional<Notification> findByIdAndClientId(UUID id, UUID clientId);
    long countByClientIdAndReadFalse(UUID clientId);
}
