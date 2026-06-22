package com.qbank.controller;

import com.qbank.domain.Statement;
import com.qbank.domain.StatementRequest;
import com.qbank.dto.statement.StatementRequestDto;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountRepository;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.StatementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.InputStream;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/statements")
@RequiredArgsConstructor
public class StatementController {

    private final StatementService statementService;
    private final AccountRepository accountRepository;

    private UUID resolveAccountId(CustomerUserDetails user) {
        if (user.getAccountId() != null) return user.getAccountId();
        var accounts = accountRepository.findByIdentityId(user.getIdentityId());
        if (accounts.isEmpty()) throw new QBankException("No account found", HttpStatus.NOT_FOUND);
        return accounts.get(0).getId();
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getStatements(
            @RequestParam(required = false) UUID currencyAccountId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        List<Statement> statements = statementService.getStatements(currencyAccountId, accountId, user.getClientId());
        return ResponseEntity.ok(Map.of("statements", statements));
    }

    @GetMapping("/{statementId}/download")
    public ResponseEntity<InputStreamResource> downloadStatement(
            @PathVariable UUID statementId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        InputStream is = statementService.downloadStatement(statementId, accountId, user.getClientId());
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION,
                "attachment; filename=\"statement-" + statementId + ".pdf\"")
            .body(new InputStreamResource(is));
    }

    @PostMapping("/request")
    public ResponseEntity<Map<String, Object>> requestStatement(
            @Valid @RequestBody StatementRequestDto request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        return ResponseEntity.status(HttpStatus.ACCEPTED)
            .body(statementService.requestCustomStatement(
                request.getCurrencyAccountId(),
                request.getPeriodStart(),
                request.getPeriodEnd(),
                accountId,
                user.getClientId()));
    }

    @GetMapping("/requests")
    public ResponseEntity<Map<String, Object>> getRequests(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        List<StatementRequest> requests = statementService.getRequests(accountId, user.getClientId());
        return ResponseEntity.ok(Map.of("requests", requests));
    }
}
