package com.qbank.controller;

import com.qbank.domain.StandingOrder;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountRepository;
import com.qbank.repository.StandingOrderRepository;
import com.qbank.security.CustomerUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/standing-orders")
@RequiredArgsConstructor
public class StandingOrderController {

    private final StandingOrderRepository standingOrderRepository;
    private final AccountRepository accountRepository;

    private UUID resolveAccountId(CustomerUserDetails user) {
        if (user.getAccountId() != null) return user.getAccountId();
        var accounts = accountRepository.findByIdentityId(user.getIdentityId());
        if (accounts.isEmpty()) throw new QBankException("No account found", HttpStatus.NOT_FOUND);
        return accounts.get(0).getId();
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getStandingOrders(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        List<StandingOrder> orders = standingOrderRepository.findByAccountIdAndClientId(accountId, user.getClientId());
        return ResponseEntity.ok(Map.of("standingOrders", orders));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createStandingOrder(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        String currencyAccountIdStr = (String) body.get("currencyAccountId");
        String savedPayeeIdStr = (String) body.get("savedPayeeId");
        String amountStr = (String) body.getOrDefault("amount", "0");
        String frequency = (String) body.getOrDefault("frequency", "monthly");

        if (currencyAccountIdStr == null || savedPayeeIdStr == null)
            throw new QBankException("currencyAccountId and savedPayeeId are required", HttpStatus.BAD_REQUEST);

        StandingOrder order = StandingOrder.builder()
            .clientId(user.getClientId())
            .accountId(accountId)
            .currencyAccountId(UUID.fromString(currencyAccountIdStr))
            .savedPayeeId(UUID.fromString(savedPayeeIdStr))
            .amount(new BigDecimal(amountStr))
            .frequency(frequency)
            .nextExecutionAt(Instant.now().plusSeconds(86400))
            .status("active")
            .build();
        order = standingOrderRepository.save(order);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(Map.of("standingOrderId", order.getId().toString(), "standingOrder", order));
    }

    @PutMapping("/{orderId}")
    public ResponseEntity<Map<String, Object>> updateStandingOrder(
            @PathVariable UUID orderId,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        StandingOrder order = standingOrderRepository.findByIdAndClientId(orderId, user.getClientId())
            .orElseThrow(() -> new QBankException("Standing order not found", HttpStatus.NOT_FOUND));
        if (body.containsKey("amount"))
            order.setAmount(new BigDecimal(body.get("amount").toString()));
        if (body.containsKey("frequency"))
            order.setFrequency((String) body.get("frequency"));
        if (body.containsKey("status"))
            order.setStatus((String) body.get("status"));
        order = standingOrderRepository.save(order);
        return ResponseEntity.ok(Map.of("standingOrder", order));
    }

    @DeleteMapping("/{orderId}")
    public ResponseEntity<Map<String, Object>> cancelStandingOrder(
            @PathVariable UUID orderId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        StandingOrder order = standingOrderRepository.findByIdAndClientId(orderId, user.getClientId())
            .orElseThrow(() -> new QBankException("Standing order not found", HttpStatus.NOT_FOUND));
        order.setStatus("cancelled");
        standingOrderRepository.save(order);
        return ResponseEntity.ok(Map.of("message", "Standing order cancelled"));
    }
}
