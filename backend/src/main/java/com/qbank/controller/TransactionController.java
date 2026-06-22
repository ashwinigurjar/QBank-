package com.qbank.controller;

import com.qbank.domain.Transaction;
import com.qbank.dto.transaction.*;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping
    public ResponseEntity<Page<Transaction>> getTransactions(
            @RequestParam UUID currencyAccountId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String type,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(
            transactionService.getTransactions(currencyAccountId, user.getClientId(), page, size, type));
    }

    @GetMapping("/{transactionId}")
    public ResponseEntity<Transaction> getTransaction(
            @PathVariable UUID transactionId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(transactionService.getTransaction(transactionId, user.getClientId()));
    }

    @PostMapping("/transfer")
    public ResponseEntity<Transaction> transfer(
            @Valid @RequestBody TransferRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(transactionService.transfer(request, user.getClientId()));
    }

    @PostMapping("/internal-transfer")
    public ResponseEntity<Transaction> internalTransfer(
            @Valid @RequestBody InternalTransferRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(transactionService.internalTransfer(request, user.getClientId()));
    }

    @PostMapping("/exchange")
    public ResponseEntity<Transaction> exchange(
            @Valid @RequestBody ExchangeRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(transactionService.exchange(request, user.getClientId()));
    }

    @PostMapping("/top-up")
    public ResponseEntity<Transaction> topUp(
            @Valid @RequestBody TopUpRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(transactionService.topUp(request, user.getClientId()));
    }

    @GetMapping("/recent")
    public ResponseEntity<Map<String, Object>> getRecentTransactions(
            @RequestParam(defaultValue = "10") int limit,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(transactionService.getRecentTransactions(user.getClientId(), limit));
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getSummary(
            @RequestParam UUID currencyAccountId,
            @RequestParam(defaultValue = "30d") String period,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(
            transactionService.getSummary(currencyAccountId, user.getClientId(), period));
    }
}
