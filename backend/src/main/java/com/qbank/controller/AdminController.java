package com.qbank.controller;

import com.qbank.domain.*;
import com.qbank.dto.admin.*;
import com.qbank.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/clients")
    public ResponseEntity<Page<Client>> getClients(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(adminService.getClients(page, size, search, status));
    }

    @GetMapping("/clients/{clientId}")
    public ResponseEntity<Client> getClient(@PathVariable UUID clientId) {
        return ResponseEntity.ok(adminService.getClient(clientId));
    }

    @PatchMapping("/clients/{clientId}/status")
    public ResponseEntity<Client> updateClientStatus(
            @PathVariable UUID clientId,
            @Valid @RequestBody ClientStatusRequest request) {
        return ResponseEntity.ok(
            adminService.updateClientStatus(clientId, request.getStatus(), request.getReason()));
    }

    @GetMapping("/transactions")
    public ResponseEntity<Page<Transaction>> getTransactions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(adminService.getAllTransactions(page, size, status));
    }

    @PatchMapping("/transactions/{transactionId}")
    public ResponseEntity<Transaction> updateTransaction(
            @PathVariable UUID transactionId,
            @Valid @RequestBody TransactionStatusRequest request) {
        return ResponseEntity.ok(
            adminService.updateTransactionStatus(transactionId, request.getStatus(), request.getNotes()));
    }

    @GetMapping("/loans")
    public ResponseEntity<Page<Loan>> getLoans(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(adminService.getAllLoans(page, size, status));
    }

    @PostMapping("/loans/{loanId}/review")
    public ResponseEntity<Loan> reviewLoan(
            @PathVariable UUID loanId,
            @Valid @RequestBody LoanReviewRequest request,
            @AuthenticationPrincipal UUID adminId) {
        return ResponseEntity.ok(
            adminService.reviewLoan(loanId, request.getDecision(), request.getNotes(), adminId));
    }

    @GetMapping("/kyc/pending")
    public ResponseEntity<List<KycDocument>> getPendingKyc() {
        return ResponseEntity.ok(adminService.getPendingKyc());
    }

    @PostMapping("/kyc/{documentId}/review")
    public ResponseEntity<KycDocument> reviewKyc(
            @PathVariable UUID documentId,
            @Valid @RequestBody KycReviewRequest request,
            @AuthenticationPrincipal UUID adminId) {
        return ResponseEntity.ok(
            adminService.reviewKyc(documentId, request.getDecision(), request.getNotes(), adminId));
    }

    @GetMapping("/support/tickets")
    public ResponseEntity<Page<SupportTicket>> getTickets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(adminService.getTickets(page, size, status));
    }

    @PatchMapping("/support/tickets/{ticketId}")
    public ResponseEntity<SupportTicket> updateTicket(
            @PathVariable UUID ticketId,
            @Valid @RequestBody TicketUpdateRequest request) {
        return ResponseEntity.ok(
            adminService.updateTicket(ticketId, request.getStatus(), request.getAssignedTo()));
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getAnalytics(
            @RequestParam(defaultValue = "30d") String period) {
        return ResponseEntity.ok(adminService.getAnalytics(period));
    }
}
