package com.qbank.service;

import com.qbank.domain.ExchangeRate;
import com.qbank.repository.ExchangeRateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExchangeRateService {

    private final ExchangeRateRepository exchangeRateRepository;

    @Cacheable(value = "exchangeRates", key = "#baseCurrency")
    public List<ExchangeRate> getRates(String baseCurrency) {
        return exchangeRateRepository.findByBaseCurrency(baseCurrency.toUpperCase());
    }

    public Map<String, Object> convertCurrency(String from, String to, BigDecimal amount) {
        if (from.equalsIgnoreCase(to)) {
            return Map.of("from", from, "to", to, "amount", amount, "converted", amount, "rate", BigDecimal.ONE);
        }

        ExchangeRate rate = exchangeRateRepository.findByBaseCurrencyAndTargetCurrency(
                from.toUpperCase(), to.toUpperCase())
            .orElseThrow(() -> new RuntimeException("Exchange rate not found for " + from + " -> " + to));

        BigDecimal converted = amount.multiply(rate.getRate()).setScale(2, RoundingMode.HALF_UP);

        return Map.of(
            "from", from.toUpperCase(),
            "to", to.toUpperCase(),
            "amount", amount,
            "converted", converted,
            "rate", rate.getRate(),
            "timestamp", rate.getUpdatedAt()
        );
    }
}
