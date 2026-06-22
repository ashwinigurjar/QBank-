package com.qbank.controller;

import com.qbank.domain.SavedPayee;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountRepository;
import com.qbank.repository.SavedPayeeRepository;
import com.qbank.security.CustomerUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payees")
@RequiredArgsConstructor
public class PayeeController {

    private final SavedPayeeRepository savedPayeeRepository;
    private final AccountRepository accountRepository;

    private UUID resolveAccountId(CustomerUserDetails user) {
        if (user.getAccountId() != null) return user.getAccountId();
        var accounts = accountRepository.findByIdentityId(user.getIdentityId());
        if (accounts.isEmpty()) throw new QBankException("No account found", HttpStatus.NOT_FOUND);
        return accounts.get(0).getId();
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getPayees(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        List<SavedPayee> payees = savedPayeeRepository
            .findByAccountIdAndClientIdAndIsDeletedFalse(accountId, user.getClientId());
        return ResponseEntity.ok(Map.of("payees", payees));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createPayee(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        String displayName = (String) body.get("displayName");
        String currency = (String) body.get("currency");
        if (displayName == null || currency == null)
            throw new QBankException("displayName and currency are required", HttpStatus.BAD_REQUEST);

        @SuppressWarnings("unchecked")
        Map<String, Object> bankIdentifiers = body.containsKey("bankIdentifiers")
            ? (Map<String, Object>) body.get("bankIdentifiers")
            : Map.of();

        SavedPayee payee = SavedPayee.builder()
            .clientId(user.getClientId())
            .accountId(accountId)
            .displayName(displayName)
            .currency(currency.toUpperCase())
            .bankIdentifiers(bankIdentifiers)
            .isDeleted(false)
            .build();
        payee = savedPayeeRepository.save(payee);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(Map.of("payeeId", payee.getId().toString(), "payee", payee));
    }

    @PutMapping("/{payeeId}")
    public ResponseEntity<Map<String, Object>> updatePayee(
            @PathVariable UUID payeeId,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        SavedPayee payee = savedPayeeRepository.findByIdAndClientId(payeeId, user.getClientId())
            .orElseThrow(() -> new QBankException("Payee not found", HttpStatus.NOT_FOUND));
        if (body.containsKey("displayName")) payee.setDisplayName((String) body.get("displayName"));
        if (body.containsKey("currency")) payee.setCurrency(((String) body.get("currency")).toUpperCase());
        if (body.containsKey("bankIdentifiers")) {
            @SuppressWarnings("unchecked")
            Map<String, Object> identifiers = (Map<String, Object>) body.get("bankIdentifiers");
            payee.setBankIdentifiers(identifiers);
        }
        payee = savedPayeeRepository.save(payee);
        return ResponseEntity.ok(Map.of("payee", payee));
    }

    @DeleteMapping("/{payeeId}")
    public ResponseEntity<Map<String, Object>> deletePayee(
            @PathVariable UUID payeeId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        SavedPayee payee = savedPayeeRepository.findByIdAndClientId(payeeId, user.getClientId())
            .orElseThrow(() -> new QBankException("Payee not found", HttpStatus.NOT_FOUND));
        payee.setDeleted(true);
        savedPayeeRepository.save(payee);
        return ResponseEntity.ok(Map.of("message", "Payee deleted successfully"));
    }
}
