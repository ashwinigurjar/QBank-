package com.qbank.controller;

import com.qbank.security.CustomerUserDetails;
import com.qbank.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/spending")
    public ResponseEntity<Map<String, Object>> spending(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestParam(defaultValue = "30d") String period) {
        return ResponseEntity.ok(analyticsService.getSpendingAnalytics(user.getAccountId(), period));
    }

    @GetMapping("/cashflow")
    public ResponseEntity<Map<String, Object>> cashflow(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestParam(defaultValue = "30d") String period) {
        return ResponseEntity.ok(analyticsService.getCashflowSummary(user.getAccountId(), period));
    }
}

