package com.qbank.service;

import com.qbank.domain.AiInsightsCache;
import com.qbank.domain.Budget;
import com.qbank.domain.Transaction;
import com.qbank.dto.insight.BudgetRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class InsightService {

    private final AiInsightsCacheRepository cacheRepository;
    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final CurrencyAccountRepository currencyAccountRepository;
    private final ClientRepository clientRepository;

    public Map<String, Object> getInsights(UUID accountId, UUID clientId) {
        // Return cached insights if fresh (< 24 hours)
        Optional<AiInsightsCache> cached = cacheRepository.findTopByClientIdOrderByGeneratedAtDesc(clientId);
        if (cached.isPresent() &&
                cached.get().getGeneratedAt().isAfter(Instant.now().minus(24, ChronoUnit.HOURS))) {
            return Map.of(
                "insights", cached.get().getInsights(),
                "generatedAt", cached.get().getGeneratedAt(),
                "cached", true
            );
        }

        // Generate basic insights from transaction data
        Map<String, Object> insights = generateInsights(accountId, clientId);

        // Cache result
        AiInsightsCache cache = AiInsightsCache.builder()
            .clientId(clientId)
            .insights((String) insights.get("summary"))
            .generatedAt(Instant.now())
            .build();
        cacheRepository.save(cache);

        insights.put("cached", false);
        return insights;
    }

    private Map<String, Object> generateInsights(UUID accountId, UUID clientId) {
        List<UUID> caIds = currencyAccountRepository.findByAccountIdAndClientId(accountId, clientId)
            .stream().map(ca -> ca.getId()).toList();

        Instant thirtyDaysAgo = Instant.now().minus(30, ChronoUnit.DAYS);
        List<Transaction> recent = transactionRepository
            .findByDebitCurrencyAccountIdInAndCreatedAtAfter(caIds, thirtyDaysAgo);

        BigDecimal totalDebits = recent.stream()
            .map(Transaction::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> byCategory = recent.stream()
            .filter(t -> t.getCategory() != null)
            .collect(Collectors.groupingBy(
                Transaction::getCategory,
                Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
            ));

        String topCategory = byCategory.entrySet().stream()
            .max(Map.Entry.comparingByValue())
            .map(Map.Entry::getKey)
            .orElse("Uncategorized");

        String summary = String.format(
            "In the last 30 days you spent %.2f across %d transactions. Your top spending category is %s.",
            totalDebits, recent.size(), topCategory
        );

        return new HashMap<>(Map.of(
            "summary", summary,
            "totalSpent30Days", totalDebits,
            "transactionCount30Days", recent.size(),
            "topCategory", topCategory,
            "byCategory", byCategory,
            "generatedAt", Instant.now()
        ));
    }

    public Map<String, Object> refreshInsights(UUID accountId, UUID clientId) {
        cacheRepository.findTopByClientIdOrderByGeneratedAtDesc(clientId).ifPresent(c -> {
            c.setGeneratedAt(Instant.now().minus(25, ChronoUnit.HOURS));
            cacheRepository.save(c);
        });
        return getInsights(accountId, clientId);
    }

    public Map<String, Object> formatForFrontend(Map<String, Object> raw) {
        Object byCategory = raw.getOrDefault("byCategory", Map.of());
        List<Map<String, Object>> breakdown = new java.util.ArrayList<>();
        if (byCategory instanceof Map<?,?> catMap) {
            catMap.forEach((k, v) -> breakdown.add(Map.of(
                "category", k.toString(),
                "amount", v
            )));
        }
        String nudge = (String) raw.getOrDefault("summary",
            "Your financial health looks good. Keep tracking your spending!");
        Object generatedAt = raw.getOrDefault("generatedAt", Instant.now());
        return Map.of(
            "spendingBreakdown", breakdown,
            "recommendations", generateRecommendations(raw),
            "ariaNudge", nudge,
            "generatedAt", generatedAt.toString()
        );
    }

    public String generateNudge(UUID accountId, UUID clientId) {
        Map<String, Object> raw = generateInsights(accountId, clientId);
        return (String) raw.getOrDefault("summary",
            "Your finances are on track. Great work managing your spending!");
    }

    private List<String> generateRecommendations(Map<String, Object> raw) {
        List<String> recs = new java.util.ArrayList<>();
        Object byCategory = raw.get("byCategory");
        if (byCategory instanceof Map<?,?> catMap && !catMap.isEmpty()) {
            catMap.entrySet().stream()
                .sorted((a, b) -> {
                    BigDecimal av = new BigDecimal(a.getValue().toString());
                    BigDecimal bv = new BigDecimal(b.getValue().toString());
                    return bv.compareTo(av);
                })
                .limit(3)
                .forEach(e -> recs.add("Consider reducing spending on " + e.getKey()));
        }
        if (recs.isEmpty()) recs.add("Start making transactions to receive personalised recommendations.");
        return recs;
    }

    public List<Budget> getBudgets(UUID accountId, UUID clientId) {
        return budgetRepository.findByClientId(clientId);
    }

    @Transactional
    public Budget createBudget(BudgetRequest request, UUID accountId, UUID clientId) {
        Budget budget = Budget.builder()
            .clientId(clientId)
            .category(request.getCategory())
            .limitAmount(request.getLimitAmount())
            .currency(request.getCurrency())
            .periodMonth(request.getPeriodMonth())
            .periodYear(request.getPeriodYear())
            .build();
        return budgetRepository.save(budget);
    }

    @Transactional
    public Budget updateBudget(UUID budgetId, BudgetRequest request, UUID accountId, UUID clientId) {
        Budget budget = budgetRepository.findByIdAndClientId(budgetId, clientId)
            .orElseThrow(() -> new QBankException("Budget not found", HttpStatus.NOT_FOUND));

        budget.setCategory(request.getCategory());
        budget.setLimitAmount(request.getLimitAmount());
        budget.setCurrency(request.getCurrency());
        budget.setPeriodMonth(request.getPeriodMonth());
        budget.setPeriodYear(request.getPeriodYear());
        return budgetRepository.save(budget);
    }

    @Transactional
    public void deleteBudget(UUID budgetId, UUID accountId, UUID clientId) {
        Budget budget = budgetRepository.findByIdAndClientId(budgetId, clientId)
            .orElseThrow(() -> new QBankException("Budget not found", HttpStatus.NOT_FOUND));
        budgetRepository.delete(budget);
    }

    public Map<String, Object> getSpendingAnalysis(UUID accountId, UUID clientId,
                                                    String period, String currency) {
        List<UUID> caIds = currencyAccountRepository.findByAccountIdAndClientId(accountId, clientId)
            .stream().map(ca -> ca.getId()).toList();

        int days = switch (period) {
            case "7d" -> 7;
            case "30d" -> 30;
            case "90d" -> 90;
            case "1y" -> 365;
            default -> 30;
        };

        Instant from = Instant.now().minus(days, ChronoUnit.DAYS);
        List<Transaction> txns = transactionRepository
            .findByDebitCurrencyAccountIdInAndCreatedAtAfter(caIds, from);

        Map<String, BigDecimal> byCategory = txns.stream()
            .filter(t -> t.getCategory() != null)
            .collect(Collectors.groupingBy(
                Transaction::getCategory,
                Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
            ));

        BigDecimal total = txns.stream()
            .map(Transaction::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return Map.of(
            "period", period,
            "totalSpent", total,
            "byCategory", byCategory,
            "transactionCount", txns.size()
        );
    }
}
