package com.qbank.controller;

import com.qbank.security.CustomerUserDetails;
import com.qbank.service.FxService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/fx")
@RequiredArgsConstructor
public class FxController {

    private final FxService fxService;

    @GetMapping("/rates")
    public ResponseEntity<Map<String, Object>> rates(
            @RequestParam(defaultValue = "USD") String base) {
        return ResponseEntity.ok(fxService.getRates());
    }

    @PostMapping("/quote")
    public ResponseEntity<Map<String, Object>> quote(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestBody Map<String, Object> body) {
        String fromCurrency = (String) body.get("fromCurrency");
        String toCurrency = (String) body.get("toCurrency");
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        BigDecimal rate = fxService.getRate(fromCurrency, toCurrency);
        BigDecimal toAmount = amount.multiply(rate).setScale(4, RoundingMode.HALF_UP);
        return ResponseEntity.ok(Map.of(
            "fromCurrency", fromCurrency,
            "toCurrency", toCurrency,
            "fromAmount", amount,
            "toAmount", toAmount,
            "rate", rate
        ));
    }

    @PostMapping("/convert")
    public ResponseEntity<Map<String, Object>> convert(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestBody Map<String, Object> body) {
        UUID fromCurrencyAccountId = UUID.fromString((String) body.get("fromCurrencyAccountId"));
        UUID toCurrencyAccountId = UUID.fromString((String) body.get("toCurrencyAccountId"));
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        return ResponseEntity.ok(fxService.convert(
            fromCurrencyAccountId, toCurrencyAccountId, amount,
            user.getAccountId(), user.getClientId()));
    }

    @GetMapping("/history")
    public ResponseEntity<Map<String, Object>> history(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        var history = fxService.getHistory(user.getAccountId(), user.getClientId(), PageRequest.of(page, size));
        return ResponseEntity.ok(Map.of(
            "content", history.getContent(),
            "total", history.getTotalElements(),
            "page", page,
            "size", size
        ));
    }
}

