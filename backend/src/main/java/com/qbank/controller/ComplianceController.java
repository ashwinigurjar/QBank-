package com.qbank.controller;

import com.qbank.security.AdminUserDetails;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.ComplianceService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/compliance")
@RequiredArgsConstructor
public class ComplianceController {

    private final ComplianceService complianceService;

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('ADMIN') or hasRole('COMPLIANCE_OFFICER')")
    public ResponseEntity<Map<String, Object>> auditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(required = false) String entityType) {
        return ResponseEntity.ok(complianceService.getAuditLogs(PageRequest.of(page, size), entityType));
    }

    @PostMapping("/sanction-check")
    @PreAuthorize("hasRole('ADMIN') or hasRole('COMPLIANCE_OFFICER')")
    public ResponseEntity<Map<String, Object>> sanctionCheck(
            @AuthenticationPrincipal AdminUserDetails admin,
            @RequestBody Map<String, String> body) {
        UUID clientId = UUID.fromString(body.getOrDefault("clientId", UUID.randomUUID().toString()));
        return ResponseEntity.ok(complianceService.runSanctionCheck(
            clientId,
            body.get("name"),
            body.getOrDefault("country", "")
        ));
    }

    @GetMapping("/sanction-checks")
    @PreAuthorize("hasRole('ADMIN') or hasRole('COMPLIANCE_OFFICER')")
    public ResponseEntity<Map<String, Object>> sanctionChecks(
            @RequestParam UUID clientId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(complianceService.getSanctionChecks(clientId, PageRequest.of(page, size)));
    }
}

