package com.qbank.controller;

import com.qbank.security.CustomerUserDetails;
import com.qbank.service.WebhookService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/webhooks")
@RequiredArgsConstructor
public class WebhookController {

    private final WebhookService webhookService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(webhookService.listEndpoints(user.getClientId()));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestBody Map<String, Object> body) {
        String url = (String) body.get("url");
        @SuppressWarnings("unchecked")
        List<String> events = (List<String>) body.getOrDefault("events", List.of());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(webhookService.createEndpoint(user.getClientId(), url, events));
    }

    @PutMapping("/{endpointId}")
    public ResponseEntity<Map<String, Object>> update(
            @AuthenticationPrincipal CustomerUserDetails user,
            @PathVariable UUID endpointId,
            @RequestBody Map<String, Object> body) {
        String url = (String) body.get("url");
        @SuppressWarnings("unchecked")
        List<String> events = (List<String>) body.get("events");
        Boolean active = (Boolean) body.get("active");
        return ResponseEntity.ok(webhookService.updateEndpoint(endpointId, user.getClientId(), url, events, active));
    }

    @DeleteMapping("/{endpointId}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal CustomerUserDetails user,
            @PathVariable UUID endpointId) {
        webhookService.deleteEndpoint(endpointId, user.getClientId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{endpointId}/deliveries")
    public ResponseEntity<Map<String, Object>> deliveries(
            @AuthenticationPrincipal CustomerUserDetails user,
            @PathVariable UUID endpointId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(webhookService.getDeliveries(endpointId, user.getClientId(), PageRequest.of(page, size)));
    }
}

