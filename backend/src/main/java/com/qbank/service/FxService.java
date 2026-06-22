package com.qbank.service;

import com.qbank.domain.CurrencyAccount;
import com.qbank.domain.FxTransaction;
import com.qbank.domain.Transaction;
import com.qbank.exception.QBankException;
import com.qbank.repository.CurrencyAccountRepository;
import com.qbank.repository.FxTransactionRepository;
import com.qbank.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class FxService {

    private static final String FX_RATES_KEY = "fx:rates";
    private static final Duration FX_TTL = Duration.ofSeconds(10);

    private final RedisTemplate<String, Object> redisTemplate;
    private final CurrencyAccountRepository currencyAccountRepository;
    private final FxTransactionRepository fxTransactionRepository;
    private final TransactionRepository transactionRepository;
    private final Random random = new Random();

    @SuppressWarnings("unchecked")
    public Map<String, Object> getRates() {
        Object cached = redisTemplate.opsForValue().get(FX_RATES_KEY);
        if (cached instanceof Map<?, ?>) {
            return (Map<String, Object>) cached;
        }
        return refreshRates();
    }

    public Map<String, Object> refreshRates() {
        double gbpEur = 1.17 + (random.nextDouble() * 0.004 - 0.002);
        double gbpUsd = 1.27 + (random.nextDouble() * 0.004 - 0.002);
        double eurUsd = 1.09 + (random.nextDouble() * 0.004 - 0.002);

        Map<String, Object> rates = new HashMap<>();
        rates.put("GBP_EUR", round(gbpEur));
        rates.put("GBP_USD", round(gbpUsd));
        rates.put("EUR_USD", round(eurUsd));
        rates.put("EUR_GBP", round(1.0 / gbpEur));
        rates.put("USD_GBP", round(1.0 / gbpUsd));
        rates.put("USD_EUR", round(1.0 / eurUsd));

        Map<String, Object> result = new HashMap<>();
        result.put("rates", rates);
        result.put("cachedAt", Instant.now().toString());
        result.put("ttlSeconds", 10);

        redisTemplate.opsForValue().set(FX_RATES_KEY, result, FX_TTL);
        return result;
    }

    public BigDecimal getRate(String fromCurrency, String toCurrency) {
        if (fromCurrency.equals(toCurrency)) return BigDecimal.ONE;
        Map<String, Object> ratesData = getRates();
        @SuppressWarnings("unchecked")
        Map<String, Object> rates = (Map<String, Object>) ratesData.get("rates");
        String key = fromCurrency + "_" + toCurrency;
        Object rate = rates.get(key);
        if (rate instanceof Number n) {
            return BigDecimal.valueOf(n.doubleValue());
        }
        return BigDecimal.ONE;
    }

    @Transactional
    public Map<String, Object> convert(UUID fromCurrencyAccountId, UUID toCurrencyAccountId,
                                       BigDecimal fromAmount, UUID accountId, UUID clientId) {
        CurrencyAccount fromAccount = currencyAccountRepository.findByIdAndClientId(fromCurrencyAccountId, clientId)
            .orElseThrow(() -> new QBankException("Source currency account not found", HttpStatus.NOT_FOUND));

        CurrencyAccount toAccount = currencyAccountRepository.findByIdAndClientId(toCurrencyAccountId, clientId)
            .orElseThrow(() -> new QBankException("Target currency account not found", HttpStatus.NOT_FOUND));

        if (!fromAccount.getAccountId().equals(accountId) || !toAccount.getAccountId().equals(accountId)) {
            throw new QBankException("Currency accounts do not belong to current account", HttpStatus.FORBIDDEN);
        }

        if (fromAccount.getBalance().compareTo(fromAmount) < 0) {
            throw new QBankException("Insufficient balance", HttpStatus.PAYMENT_REQUIRED);
        }

        BigDecimal rate = getRate(fromAccount.getCurrency(), toAccount.getCurrency());
        BigDecimal toAmount = fromAmount.multiply(rate).setScale(4, RoundingMode.HALF_UP);

        fromAccount.setBalance(fromAccount.getBalance().subtract(fromAmount));
        toAccount.setBalance(toAccount.getBalance().add(toAmount));
        currencyAccountRepository.save(fromAccount);
        currencyAccountRepository.save(toAccount);

        FxTransaction fxTx = FxTransaction.builder()
            .clientId(clientId)
            .accountId(accountId)
            .fromCurrencyAccountId(fromCurrencyAccountId)
            .toCurrencyAccountId(toCurrencyAccountId)
            .rate(rate)
            .fromAmount(fromAmount)
            .toAmount(toAmount)
            .build();
        FxTransaction saved = fxTransactionRepository.save(fxTx);

        // Create transaction ledger entries
        transactionRepository.save(Transaction.builder()
            .clientId(clientId)
            .currencyAccountId(fromCurrencyAccountId)
            .type("exchange")
            .currency(fromAccount.getCurrency())
            .amount(fromAmount)
            .category("FX")
            .status("completed")
            .description("FX exchange to " + toAccount.getCurrency())
            .build());

        transactionRepository.save(Transaction.builder()
            .clientId(clientId)
            .currencyAccountId(toCurrencyAccountId)
            .type("exchange")
            .currency(toAccount.getCurrency())
            .amount(toAmount)
            .category("FX")
            .status("completed")
            .description("FX exchange from " + fromAccount.getCurrency())
            .build());

        return Map.of(
            "fxTransactionId", saved.getId(),
            "rate", rate,
            "fromAmount", fromAmount,
            "toAmount", toAmount,
            "executedAt", saved.getExecutedAt().toString()
        );
    }

    public Page<FxTransaction> getHistory(UUID accountId, UUID clientId, Pageable pageable) {
        return fxTransactionRepository.findByAccountIdAndClientIdOrderByExecutedAtDesc(accountId, clientId, pageable);
    }

    private double round(double value) {
        return Math.round(value * 1000.0) / 1000.0;
    }
}
