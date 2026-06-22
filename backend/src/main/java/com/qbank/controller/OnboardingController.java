package com.qbank.controller;

import com.qbank.dto.kyc.KycSubmitRequest;
import com.qbank.security.CurrentClientId;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.KycService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/onboarding")
@RequiredArgsConstructor
public class OnboardingController {

    private final KycService kycService;

    @PostMapping("/kyc/submit")
    public ResponseEntity<Map<String, Object>> submit(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestBody KycSubmitRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(kycService.submit(request, user.getIdentityId(), user.getAccountId()));
    }

    @PostMapping("/kyc/documents")
    public ResponseEntity<Map<String, Object>> uploadDocument(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestParam("file") MultipartFile file,
            @RequestParam("documentType") String documentType,
            @RequestParam(value = "applicationId", required = false) UUID applicationId) {
        if (file.getSize() > 10 * 1024 * 1024) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                .body(Map.of("error", "FILE_TOO_LARGE"));
        }
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(kycService.uploadDocument(file, documentType, applicationId, user.getIdentityId()));
    }

    @GetMapping("/kyc/status")
    public ResponseEntity<Map<String, Object>> getStatus(@AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(kycService.getStatus(user.getIdentityId(), user.getAccountId()));
    }

    @PostMapping("/kyc/resubmit")
    public ResponseEntity<Map<String, Object>> resubmit(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestParam("file") MultipartFile file,
            @RequestParam("documentType") String documentType,
            @RequestParam(value = "message", required = false) String message) {
        return ResponseEntity.ok(kycService.resubmit(file, documentType, message,
            user.getIdentityId(), user.getAccountId()));
    }

    @PostMapping("/kyc/ai-parse")
    public ResponseEntity<Map<String, Object>> aiParse(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestBody Map<String, String> request) {
        UUID documentId = UUID.fromString(request.get("documentId"));
        String selfieIdStr = request.get("selfieDocumentId");
        UUID selfieDocumentId = selfieIdStr != null ? UUID.fromString(selfieIdStr) : null;
        return ResponseEntity.ok(kycService.aiParse(documentId, selfieDocumentId, user.getIdentityId()));
    }
}

