package com.qbank.service;

import com.qbank.entity.WebhookEndpoint;
import com.qbank.entity.WebhookDelivery;
import com.qbank.exception.QBankException;
import com.qbank.repository.WebhookEndpointRepository;
import com.qbank.repository.WebhookDeliveryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class WebhookService {

    private final WebhookEndpointRepository endpointRepository;
    private final WebhookDeliveryRepository deliveryRepository;

    public Map<String, Object> listEndpoints(UUID clientId) {
        List<WebhookEndpoint> endpoints = endpointRepository.findByClientId(clientId);
        return Map.of("endpoints", endpoints.stream().map(this::toMap).toList());
    }

    @Transactional
    public Map<String, Object> createEndpoint(UUID clientId, String url, List<String> events) {
        String secret = "whsec_" + UUID.randomUUID().toString().replace("-", "");
        WebhookEndpoint endpoint = WebhookEndpoint.builder()
            .clientId(clientId)
            .url(url)
            .events(String.join(",", events))
            .secret(secret)
            .build();
        endpoint = endpointRepository.save(endpoint);
        Map<String, Object> result = new LinkedHashMap<>(toMap(endpoint));
        result.put("secret", secret); // Only shown on creation
        return result;
    }

    @Transactional
    public Map<String, Object> updateEndpoint(UUID endpointId, UUID clientId, String url, List<String> events, Boolean active) {
        WebhookEndpoint endpoint = endpointRepository.findByIdAndClientId(endpointId, clientId)
            .orElseThrow(() -> QBankException.notFound("Webhook endpoint not found"));
        if (url != null) endpoint.setUrl(url);
        if (events != null) endpoint.setEvents(String.join(",", events));
        if (active != null) endpoint.setActive(active);
        endpointRepository.save(endpoint);
        return toMap(endpoint);
    }

    @Transactional
    public void deleteEndpoint(UUID endpointId, UUID clientId) {
        WebhookEndpoint endpoint = endpointRepository.findByIdAndClientId(endpointId, clientId)
            .orElseThrow(() -> QBankException.notFound("Webhook endpoint not found"));
        endpointRepository.delete(endpoint);
    }

    public Map<String, Object> getDeliveries(UUID endpointId, UUID clientId, Pageable pageable) {
        // Verify ownership
        endpointRepository.findByIdAndClientId(endpointId, clientId)
            .orElseThrow(() -> QBankException.notFound("Webhook endpoint not found"));
        Page<WebhookDelivery> page = deliveryRepository.findByEndpointIdOrderByCreatedAtDesc(endpointId, pageable);
        return Map.of(
            "deliveries", page.getContent().stream().map(this::deliveryToMap).toList(),
            "totalElements", page.getTotalElements()
        );
    }

    private Map<String, Object> toMap(WebhookEndpoint e) {
        return Map.of(
            "endpointId", e.getId(),
            "url", e.getUrl(),
            "events", e.getEvents() != null ? Arrays.asList(e.getEvents().split(",")) : List.of(),
            "active", e.isActive(),
            "createdAt", e.getCreatedAt()
        );
    }

    private Map<String, Object> deliveryToMap(WebhookDelivery d) {
        return Map.of(
            "deliveryId", d.getId(),
            "event", d.getEvent(),
            "statusCode", d.getStatusCode(),
            "success", d.isSuccess(),
            "createdAt", d.getCreatedAt()
        );
    }
}
