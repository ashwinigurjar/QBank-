package com.qbank.controller;

import com.qbank.repository.AccountRepository;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.InsightService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/insights")
@RequiredArgsConstructor
public class InsightController {

    private final InsightService insightService;
    private final AccountRepository accountRepository;

    private UUID resolveAccountId(CustomerUserDetails user) {
        if (user.getAccountId() != null) return user.getAccountId();
        var accounts = accountRepository.findByIdentityId(user.getIdentityId());
        if (accounts.isEmpty()) return null;
        return accounts.get(0).getId();
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getInsights(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        if (accountId == null) {
            return ResponseEntity.ok(Map.of(
                "spendingBreakdown", List.of(),
                "recommendations", List.of(),
                "ariaNudge", "Welcome! Start making transactions to see insights.",
                "generatedAt", Instant.now().toString()
            ));
        }
        Map<String, Object> raw = insightService.getInsights(accountId, user.getClientId());
        return ResponseEntity.ok(insightService.formatForFrontend(raw));
    }

    @GetMapping("/nudge")
    public ResponseEntity<Map<String, Object>> getNudge(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        String nudge = accountId != null
            ? insightService.generateNudge(accountId, user.getClientId())
            : "Welcome to QBank. Your AI assistant is ready to help.";
        return ResponseEntity.ok(Map.of(
            "nudge", nudge,
            "generatedAt", Instant.now().toString()
        ));
    }

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refreshInsights(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        if (accountId == null) return ResponseEntity.ok(Map.of("message", "No account found"));
        Map<String, Object> raw = insightService.refreshInsights(accountId, user.getClientId());
        return ResponseEntity.ok(insightService.formatForFrontend(raw));
    }

    @GetMapping("/spending")
    public ResponseEntity<Map<String, Object>> getSpendingAnalysis(
            @RequestParam(defaultValue = "30d") String period,
            @RequestParam(required = false) String currency,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        if (accountId == null) return ResponseEntity.ok(Map.of("period", period, "totalSpent", 0, "byCategory", Map.of()));
        return ResponseEntity.ok(
            insightService.getSpendingAnalysis(accountId, user.getClientId(), period, currency));
    }
}
