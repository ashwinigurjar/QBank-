package com.qbank.controller;

import com.qbank.domain.Account;
import com.qbank.domain.Beneficiary;
import com.qbank.domain.CurrencyAccount;
import com.qbank.dto.account.AddBeneficiaryRequest;
import com.qbank.dto.account.CreateAccountRequest;
import com.qbank.dto.account.CreateCurrencyAccountRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountRepository;
import com.qbank.repository.CurrencyAccountRepository;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;
    private final AccountRepository accountRepository;
    private final CurrencyAccountRepository currencyAccountRepository;

    private UUID resolveAccountId(CustomerUserDetails user) {
        if (user.getAccountId() != null) return user.getAccountId();
        List<Account> accounts = accountRepository.findByIdentityId(user.getIdentityId());
        if (accounts.isEmpty()) throw new QBankException("No accounts found", HttpStatus.NOT_FOUND);
        return accounts.get(0).getId();
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getMe(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        Account account = accountRepository.findByIdAndIdentityId(accountId, user.getIdentityId())
            .orElseThrow(() -> new QBankException("Account not found", HttpStatus.NOT_FOUND));
        List<CurrencyAccount> currencyAccounts =
            currencyAccountRepository.findByAccountIdAndClientId(accountId, account.getClientId());

        final String nativeCcy = account.getNativeCurrency() != null ? account.getNativeCurrency() : "GBP";
        Map<String, Object> accountMap = new LinkedHashMap<>();
        accountMap.put("id", account.getId().toString());
        accountMap.put("customerId", account.getCustomerId() != null ? account.getCustomerId()
            : "CUS" + account.getId().toString().replace("-","").substring(0,10));
        accountMap.put("accountType", account.getAccountType() != null ? account.getAccountType() : "individual");
        accountMap.put("status", account.getStatus());
        accountMap.put("nativeCurrency", nativeCcy);

        List<Map<String, Object>> ccaList = currencyAccounts.stream().map(ca -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", ca.getId().toString());
            m.put("currency", ca.getCurrency());
            m.put("balance", ca.getBalance().doubleValue());
            m.put("status", ca.getStatus() != null ? ca.getStatus() : "active");
            m.put("isPrimary", nativeCcy.equals(ca.getCurrency()));
            Map<String, String> identifiers = new LinkedHashMap<>();
            if (ca.getIban() != null) identifiers.put("iban", ca.getIban());
            if (ca.getAccountNumber() != null) identifiers.put("accountNumber", ca.getAccountNumber());
            m.put("identifiers", identifiers);
            return m;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("account", accountMap, "currencyAccounts", ccaList));
    }

    @GetMapping("/me/memberships")
    public ResponseEntity<Map<String, Object>> getMemberships(
            @AuthenticationPrincipal CustomerUserDetails user) {
        List<Account> accounts = accountRepository.findByIdentityId(user.getIdentityId());
        List<Map<String, Object>> memberships = accounts.stream().map(a -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("accountId", a.getId().toString());
            String name = a.getAlias() != null ? a.getAlias() :
                (a.getAccountType() != null
                    ? a.getAccountType().substring(0,1).toUpperCase() + a.getAccountType().substring(1) + " Account"
                    : "Account");
            m.put("accountName", name);
            m.put("role", "owner");
            m.put("accountType", a.getAccountType() != null ? a.getAccountType() : "individual");
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(Map.of("memberships", memberships));
    }

    @PostMapping("/switch")
    public ResponseEntity<Map<String, Object>> switchAccount(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID newAccountId = UUID.fromString(body.get("accountId"));
        accountRepository.findByIdAndIdentityId(newAccountId, user.getIdentityId())
            .orElseThrow(() -> new QBankException("Account not found or access denied", HttpStatus.FORBIDDEN));
        return ResponseEntity.ok(Map.of("message", "Account switched", "accountId", newAccountId.toString()));
    }

    @PostMapping("/request-currency")
    public ResponseEntity<Map<String, Object>> requestCurrency(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        Account account = accountRepository.findByIdAndIdentityId(accountId, user.getIdentityId())
            .orElseThrow(() -> new QBankException("Account not found", HttpStatus.NOT_FOUND));
        String requestedCurrency = body.get("requestedCurrency");
        if (requestedCurrency == null || requestedCurrency.isBlank())
            throw new QBankException("requestedCurrency is required", HttpStatus.BAD_REQUEST);
        CurrencyAccount ca = CurrencyAccount.builder()
            .accountId(accountId)
            .clientId(account.getClientId())
            .currency(requestedCurrency.toUpperCase())
            .balance(BigDecimal.ZERO)
            .status("pending_activation")
            .build();
        ca = currencyAccountRepository.save(ca);
        return ResponseEntity.ok(Map.of("requestId", ca.getId().toString(), "status", "pending"));
    }

    @GetMapping("/requests")
    public ResponseEntity<Map<String, Object>> getRequests(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        Account account = accountRepository.findByIdAndIdentityId(accountId, user.getIdentityId())
            .orElse(null);
        if (account == null) return ResponseEntity.ok(Map.of("requests", List.of()));
        List<CurrencyAccount> pending = currencyAccountRepository
            .findByAccountIdAndClientId(accountId, account.getClientId())
            .stream().filter(ca -> "pending_activation".equals(ca.getStatus())).toList();
        List<Map<String, Object>> requests = pending.stream().map(ca -> Map.<String, Object>of(
            "id", ca.getId().toString(),
            "requestedCurrency", ca.getCurrency(),
            "status", "pending",
            "requestedAt", ca.getCreatedAt() != null ? ca.getCreatedAt().toString() : ""
        )).collect(Collectors.toList());
        return ResponseEntity.ok(Map.of("requests", requests));
    }

    @GetMapping
    public ResponseEntity<List<Account>> getAccounts(
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(accountService.getAccounts(user.getIdentityId()));
    }

    @PostMapping
    public ResponseEntity<Account> createAccount(
            @Valid @RequestBody CreateAccountRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(accountService.createAccount(request, user.getIdentityId()));
    }

    @GetMapping("/{accountId}")
    public ResponseEntity<Account> getAccount(
            @PathVariable UUID accountId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(accountService.getAccount(accountId, user.getIdentityId()));
    }

    @GetMapping("/{accountId}/currency-accounts")
    public ResponseEntity<List<CurrencyAccount>> getCurrencyAccounts(
            @PathVariable UUID accountId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(
            accountService.getCurrencyAccounts(accountId, user.getIdentityId()));
    }

    @PostMapping("/{accountId}/currency-accounts")
    public ResponseEntity<CurrencyAccount> createCurrencyAccount(
            @PathVariable UUID accountId,
            @Valid @RequestBody CreateCurrencyAccountRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(accountService.createCurrencyAccount(accountId, request, user.getIdentityId()));
    }

    @GetMapping("/{accountId}/beneficiaries")
    public ResponseEntity<List<Beneficiary>> getBeneficiaries(
            @PathVariable UUID accountId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(
            accountService.getBeneficiaries(accountId, user.getIdentityId()));
    }

    @PostMapping("/{accountId}/beneficiaries")
    public ResponseEntity<Beneficiary> addBeneficiary(
            @PathVariable UUID accountId,
            @Valid @RequestBody AddBeneficiaryRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(accountService.addBeneficiary(accountId, request, user.getIdentityId()));
    }

    @DeleteMapping("/{accountId}/beneficiaries/{beneficiaryId}")
    public ResponseEntity<Void> deleteBeneficiary(
            @PathVariable UUID accountId,
            @PathVariable UUID beneficiaryId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        accountService.deleteBeneficiary(accountId, beneficiaryId, user.getIdentityId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{accountId}/balance-summary")
    public ResponseEntity<Map<String, Object>> getBalanceSummary(
            @PathVariable UUID accountId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(
            accountService.getBalanceSummary(accountId, user.getIdentityId()));
    }
}
