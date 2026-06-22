package com.qbank.service;

import com.qbank.repository.PaymentRepository;
import com.qbank.repository.AccountRepository;
import com.qbank.domain.Payment;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final PaymentRepository paymentRepository;
    private final AccountRepository accountRepository;

    public Map<String, Object> getSpendingAnalytics(UUID accountId, String period) {
        Instant from = switch (period) {
            case "7d" -> Instant.now().minus(7, ChronoUnit.DAYS);
            case "90d" -> Instant.now().minus(90, ChronoUnit.DAYS);
            case "1y" -> Instant.now().minus(365, ChronoUnit.DAYS);
            default -> Instant.now().minus(30, ChronoUnit.DAYS); // 30d
        };

        List<Payment> payments = paymentRepository.findByAccountIdAndInitiatedAtAfter(accountId, from);

        BigDecimal totalSpent = payments.stream()
            .map(Payment::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> byRail = payments.stream()
            .collect(Collectors.groupingBy(
                Payment::getPaymentRail,
                Collectors.reducing(BigDecimal.ZERO, Payment::getAmount, BigDecimal::add)
            ));

        Map<String, Long> countByStatus = payments.stream()
            .collect(Collectors.groupingBy(Payment::getStatus, Collectors.counting()));

        return Map.of(
            "period", period,
            "from", from,
            "totalSpent", totalSpent,
            "transactionCount", payments.size(),
            "byPaymentRail", byRail,
            "byStatus", countByStatus
        );
    }

    public Map<String, Object> getCashflowSummary(UUID accountId, String period) {
        Instant from = switch (period) {
            case "7d" -> Instant.now().minus(7, ChronoUnit.DAYS);
            case "90d" -> Instant.now().minus(90, ChronoUnit.DAYS);
            default -> Instant.now().minus(30, ChronoUnit.DAYS);
        };

        List<Payment> payments = paymentRepository.findByAccountIdAndInitiatedAtAfter(accountId, from);

        BigDecimal totalOutgoing = payments.stream()
            .filter(p -> "completed".equals(p.getStatus()))
            .map(Payment::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return Map.of(
            "period", period,
            "from", from,
            "totalOutgoing", totalOutgoing,
            "completedTransactions", payments.stream().filter(p -> "completed".equals(p.getStatus())).count(),
            "pendingTransactions", payments.stream().filter(p -> "pending".equals(p.getStatus())).count()
        );
    }
}
