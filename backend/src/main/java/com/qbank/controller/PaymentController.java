package com.qbank.controller;

import com.qbank.dto.payment.*;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/api/v1/payments/intent")
    public ResponseEntity<Map<String, Object>> createIntent(
            @AuthenticationPrincipal CustomerUserDetails user,
            @Valid @RequestBody PaymentIntentRequest request) {
        return ResponseEntity.ok(paymentService.createIntent(request, user.getClientId(), user.getAccountId()));
    }

    @PostMapping("/api/v1/payments/confirm")
    public ResponseEntity<Map<String, Object>> confirm(
            @AuthenticationPrincipal CustomerUserDetails user,
            @Valid @RequestBody PaymentConfirmRequest request) {
        return ResponseEntity.ok(paymentService.confirmPayment(request, user.getClientId(), user.getAccountId()));
    }

    @GetMapping({"/api/v1/payments/history", "/api/payments/history", "/api/payments"})
    public ResponseEntity<Map<String, Object>> history(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(paymentService.getHistory(user.getAccountId(), PageRequest.of(page, size)));
    }

    @GetMapping({"/api/v1/payments/{paymentId}", "/api/payments/{paymentId}"})
    public ResponseEntity<Map<String, Object>> getPayment(
            @AuthenticationPrincipal CustomerUserDetails user,
            @PathVariable UUID paymentId) {
        return ResponseEntity.ok(paymentService.getPayment(paymentId, user.getAccountId()));
    }

    @PostMapping("/api/v1/payments/bulk")
    public ResponseEntity<Map<String, Object>> bulk(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(paymentService.processBulk(file, user.getClientId(), user.getAccountId()));
    }

    @GetMapping("/api/v1/payments/bulk/{jobId}/status")
    public ResponseEntity<Map<String, Object>> bulkStatus(
            @AuthenticationPrincipal CustomerUserDetails user,
            @PathVariable UUID jobId) {
        return ResponseEntity.ok(paymentService.getBulkStatus(jobId, user.getClientId()));
    }

    @GetMapping({"/api/v1/payments/links", "/api/payments/links", "/api/payment-links"})
    public ResponseEntity<Map<String, Object>> listLinks(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(paymentService.listPaymentLinks(user.getClientId(), user.getAccountId(), PageRequest.of(page, size)));
    }

    @PostMapping({"/api/v1/payments/links", "/api/payments/links", "/api/payment-links"})
    public ResponseEntity<Map<String, Object>> createLink(
            @AuthenticationPrincipal CustomerUserDetails user,
            @Valid @RequestBody PaymentLinkRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(paymentService.createPaymentLink(request, user.getClientId(), user.getAccountId()));
    }

    @PutMapping({"/api/v1/payments/links/{linkId}/cancel", "/api/payment-links/{linkId}/cancel"})
    public ResponseEntity<Map<String, Object>> cancelLinkPut(
            @AuthenticationPrincipal CustomerUserDetails user,
            @PathVariable UUID linkId) {
        return ResponseEntity.ok(paymentService.cancelPaymentLink(linkId, user.getClientId()));
    }

    @DeleteMapping({"/api/v1/payments/links/{linkId}", "/api/payment-links/{linkId}"})
    public ResponseEntity<Map<String, Object>> cancelLink(
            @AuthenticationPrincipal CustomerUserDetails user,
            @PathVariable UUID linkId) {
        return ResponseEntity.ok(paymentService.cancelPaymentLink(linkId, user.getClientId()));
    }
}
