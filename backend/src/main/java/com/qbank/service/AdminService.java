package com.qbank.service;

import com.qbank.domain.*;
import com.qbank.dto.admin.*;
import com.qbank.exception.QBankException;
import com.qbank.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ClientRepository clientRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final LoanRepository loanRepository;
    private final SupportTicketRepository supportTicketRepository;
    private final KycDocumentRepository kycDocumentRepository;
    private final NotificationService notificationService;

    public Map<String, Object> getDashboardStats() {
        long totalClients = clientRepository.count();
        long activeAccounts = accountRepository.countByStatus("active");
        long pendingKyc = kycDocumentRepository.countByStatus("pending");
        long openTickets = supportTicketRepository.countByStatus("open");

        Instant today = Instant.now().truncatedTo(ChronoUnit.DAYS);
        long transactionsToday = transactionRepository.countByCreatedAtAfter(today);

        return Map.of(
            "totalClients", totalClients,
            "activeAccounts", activeAccounts,
            "pendingKycVerifications", pendingKyc,
            "openSupportTickets", openTickets,
            "transactionsToday", transactionsToday
        );
    }

    public Page<Client> getClients(int page, int size, String search, String status) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (search != null && !search.isBlank()) {
            return clientRepository.searchClients(search, pageRequest);
        }
        if (status != null && !status.isBlank()) {
            return clientRepository.findByStatus(status, pageRequest);
        }
        return clientRepository.findAll(pageRequest);
    }

    public Client getClient(UUID clientId) {
        return clientRepository.findById(clientId)
            .orElseThrow(() -> new QBankException("Client not found", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public Client updateClientStatus(UUID clientId, String status, String reason) {
        Client client = clientRepository.findById(clientId)
            .orElseThrow(() -> new QBankException("Client not found", HttpStatus.NOT_FOUND));
        client.setStatus(status);
        client = clientRepository.save(client);

        notificationService.createNotification(
            clientId, "account_status", "Account Status Update",
            "Your account status has been updated to: " + status +
                (reason != null ? ". Reason: " + reason : "")
        );

        return client;
    }

    public Page<Transaction> getAllTransactions(int page, int size, String status) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (status != null && !status.isBlank()) {
            return transactionRepository.findByStatus(status, pageRequest);
        }
        return transactionRepository.findAll(pageRequest);
    }

    @Transactional
    public Transaction updateTransactionStatus(UUID transactionId, String status, String notes) {
        Transaction transaction = transactionRepository.findById(transactionId)
            .orElseThrow(() -> new QBankException("Transaction not found", HttpStatus.NOT_FOUND));
        transaction.setStatus(status);
        if (notes != null) transaction.setDescription(notes);
        return transactionRepository.save(transaction);
    }

    public Page<Loan> getAllLoans(int page, int size, String status) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (status != null && !status.isBlank()) {
            return loanRepository.findByStatus(status, pageRequest);
        }
        return loanRepository.findAll(pageRequest);
    }

    @Transactional
    public Loan reviewLoan(UUID loanId, String decision, String notes, UUID reviewerId) {
        Loan loan = loanRepository.findById(loanId)
            .orElseThrow(() -> new QBankException("Loan not found", HttpStatus.NOT_FOUND));

        if (!"pending".equals(loan.getStatus())) {
            throw new QBankException("Loan is not in pending state", HttpStatus.BAD_REQUEST);
        }

        loan.setStatus("approved".equals(decision) ? "approved" : "rejected");
        loan.setReviewedBy(reviewerId);
        loan.setReviewedAt(Instant.now());
        loan.setReviewNotes(notes);
        loan = loanRepository.save(loan);

        notificationService.createNotification(
            loan.getClientId(), "loan_decision", "Loan Application Update",
            "Your loan application has been " + loan.getStatus() +
                (notes != null ? ". Notes: " + notes : "")
        );

        return loan;
    }

    public List<KycDocument> getPendingKyc() {
        return kycDocumentRepository.findByStatus("pending");
    }

    @Transactional
    public KycDocument reviewKyc(UUID documentId, String decision, String notes, UUID reviewerId) {
        KycDocument doc = kycDocumentRepository.findById(documentId)
            .orElseThrow(() -> new QBankException("KYC document not found", HttpStatus.NOT_FOUND));

        doc.setStatus("approved".equals(decision) ? "approved" : "rejected");
        doc.setReviewedBy(reviewerId);
        doc.setReviewedAt(Instant.now());
        doc.setReviewNotes(notes);
        return kycDocumentRepository.save(doc);
    }

    public Page<SupportTicket> getTickets(int page, int size, String status) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (status != null && !status.isBlank()) {
            return supportTicketRepository.findByStatus(status, pageRequest);
        }
        return supportTicketRepository.findAll(pageRequest);
    }

    @Transactional
    public SupportTicket updateTicket(UUID ticketId, String status, String assignedTo) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
            .orElseThrow(() -> new QBankException("Ticket not found", HttpStatus.NOT_FOUND));
        if (status != null) ticket.setStatus(status);
        if (assignedTo != null) ticket.setAssignedTo(assignedTo);
        return supportTicketRepository.save(ticket);
    }

    public Map<String, Object> getAnalytics(String period) {
        int days = switch (period) {
            case "7d" -> 7;
            case "30d" -> 30;
            case "90d" -> 90;
            default -> 30;
        };
        Instant from = Instant.now().minus(days, ChronoUnit.DAYS);

        long newClients = clientRepository.countByCreatedAtAfter(from);
        long newTransactions = transactionRepository.countByCreatedAtAfter(from);
        long newLoans = loanRepository.countByCreatedAtAfter(from);

        return Map.of(
            "period", period,
            "newClients", newClients,
            "newTransactions", newTransactions,
            "newLoanApplications", newLoans
        );
    }
}
