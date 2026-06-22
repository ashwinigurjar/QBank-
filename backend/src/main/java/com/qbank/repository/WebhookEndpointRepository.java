package com.qbank.repository;

import com.qbank.entity.WebhookEndpoint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WebhookEndpointRepository extends JpaRepository<WebhookEndpoint, UUID> {
    List<WebhookEndpoint> findByClientId(UUID clientId);
    Optional<WebhookEndpoint> findByIdAndClientId(UUID id, UUID clientId);
}
