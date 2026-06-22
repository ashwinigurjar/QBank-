package com.qbank.webhook;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface WebhookEventRepository extends JpaRepository<WebhookEvent, UUID> {
    Page<WebhookEvent> findByClientId(String clientId, Pageable pageable);
    List<WebhookEvent> findByStatusAndAttemptCountLessThan(String status, int maxAttempts);
}
