package com.qbank.controller;

import com.qbank.dto.*;
import com.qbank.security.JwtUserDetails;
import com.qbank.service.CurrencyAccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/clients/me/accounts/{accountId}/currency-accounts")
@RequiredArgsConstructor
public class CurrencyAccountController {

    private final CurrencyAccountService currencyAccountService;

    @GetMapping
    public ResponseEntity<Object> list(@AuthenticationPrincipal JwtUserDetails userDetails,
                                        @PathVariable UUID accountId) {
        return ResponseEntity.ok(
            currencyAccountService.listCurrencyAccounts(accountId, userDetails.getClientId()));
    }

    @PostMapping
    public ResponseEntity<Object> create(@AuthenticationPrincipal JwtUserDetails userDetails,
                                          @PathVariable UUID accountId,
                                          @Valid @RequestBody CreateCurrencyAccountRequest request) {
        return ResponseEntity.status(201).body(
            currencyAccountService.createCurrencyAccount(accountId, userDetails.getClientId(), request));
    }

    @GetMapping("/{currencyAccountId}")
    public ResponseEntity<Object> get(@AuthenticationPrincipal JwtUserDetails userDetails,
                                       @PathVariable UUID accountId,
                                       @PathVariable UUID currencyAccountId) {
        return ResponseEntity.ok(
            currencyAccountService.getCurrencyAccount(currencyAccountId, accountId, userDetails.getClientId()));
    }

    @PatchMapping("/{currencyAccountId}/status")
    public ResponseEntity<Object> updateStatus(@AuthenticationPrincipal JwtUserDetails userDetails,
                                                @PathVariable UUID accountId,
                                                @PathVariable UUID currencyAccountId,
                                                @Valid @RequestBody UpdateStatusRequest request) {
        return ResponseEntity.ok(
            currencyAccountService.updateStatus(currencyAccountId, accountId,
                userDetails.getClientId(), request.getStatus()));
    }
}
