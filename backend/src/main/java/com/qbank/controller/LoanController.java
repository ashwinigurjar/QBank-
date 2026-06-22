package com.qbank.controller;

import com.qbank.domain.Loan;
import com.qbank.domain.LoanRepayment;
import com.qbank.dto.loan.LoanApplicationRequest;
import com.qbank.dto.loan.LoanRepaymentRequest;
import com.qbank.service.LoanService;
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
@RequestMapping("/api/loans")
@RequiredArgsConstructor
public class LoanController {

    private final LoanService loanService;

    @GetMapping
    public ResponseEntity<List<Loan>> getLoans(@AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(loanService.getLoans(clientId));
    }

    @PostMapping
    public ResponseEntity<Loan> applyForLoan(
            @Valid @RequestBody LoanApplicationRequest request,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(loanService.applyForLoan(request, clientId));
    }

    @GetMapping("/{loanId}")
    public ResponseEntity<Loan> getLoan(
            @PathVariable UUID loanId,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(loanService.getLoan(loanId, clientId));
    }

    @PostMapping("/{loanId}/repay")
    public ResponseEntity<LoanRepayment> repay(
            @PathVariable UUID loanId,
            @Valid @RequestBody LoanRepaymentRequest request,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(loanService.makeRepayment(loanId, request, clientId));
    }

    @GetMapping("/{loanId}/repayments")
    public ResponseEntity<List<LoanRepayment>> getRepayments(
            @PathVariable UUID loanId,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(loanService.getRepayments(loanId, clientId));
    }

    @GetMapping("/{loanId}/schedule")
    public ResponseEntity<Map<String, Object>> getSchedule(
            @PathVariable UUID loanId,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(loanService.getRepaymentSchedule(loanId, clientId));
    }
}
