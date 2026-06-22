package com.qbank.controller;

import com.qbank.domain.Budget;
import com.qbank.dto.insight.BudgetRequest;
import com.qbank.repository.AccountRepository;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.InsightService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final InsightService insightService;
    private final AccountRepository accountRepository;

    private UUID resolveAccountId(CustomerUserDetails user) {
        if (user.getAccountId() != null) return user.getAccountId();
        var accounts = accountRepository.findByIdentityId(user.getIdentityId());
        if (accounts.isEmpty()) return null;
        return accounts.get(0).getId();
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getBudgets(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        if (accountId == null) return ResponseEntity.ok(Map.of("budgets", List.of()));
        List<Budget> budgets = insightService.getBudgets(accountId, user.getClientId());
        return ResponseEntity.ok(Map.of("budgets", budgets));
    }

    @PostMapping
    public ResponseEntity<Budget> createBudget(
            @Valid @RequestBody BudgetRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(insightService.createBudget(request, accountId, user.getClientId()));
    }

    @PutMapping("/{budgetId}")
    public ResponseEntity<Budget> updateBudget(
            @PathVariable UUID budgetId,
            @Valid @RequestBody BudgetRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        return ResponseEntity.ok(insightService.updateBudget(budgetId, request, accountId, user.getClientId()));
    }

    @DeleteMapping("/{budgetId}")
    public ResponseEntity<Void> deleteBudget(
            @PathVariable UUID budgetId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        insightService.deleteBudget(budgetId, accountId, user.getClientId());
        return ResponseEntity.noContent().build();
    }
}
