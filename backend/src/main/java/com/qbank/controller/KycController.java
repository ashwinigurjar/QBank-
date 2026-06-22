package com.qbank.controller;

import com.qbank.dto.kyc.KycSubmitRequest;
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
@RequestMapping("/api/kyc")
@RequiredArgsConstructor
public class KycController {

    private final KycService kycService;

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getStatus(
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(kycService.getStatus(user.getIdentityId()));
    }

    @GetMapping("/documents")
    public ResponseEntity<?> getDocuments(
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(kycService.getDocuments(user.getIdentityId()));
    }

    @PostMapping("/documents")
    public ResponseEntity<Map<String, Object>> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("documentType") String documentType,
            @RequestParam(value = "applicationId", required = false) UUID applicationId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(kycService.uploadDocument(file, documentType, applicationId, user.getIdentityId()));
    }

    @GetMapping("/documents/{documentId}")
    public ResponseEntity<Map<String, Object>> getDocumentUrl(
            @PathVariable UUID documentId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(
            kycService.getDocumentDownloadUrl(documentId, user.getIdentityId()));
    }

    @PostMapping("/submit")
    public ResponseEntity<Map<String, Object>> submit(
            @Valid @RequestBody KycSubmitRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(kycService.submit(request, user.getIdentityId(), user.getAccountId()));
    }

    @PostMapping("/ai-parse")
    public ResponseEntity<Map<String, Object>> aiParse(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID documentId = UUID.fromString(body.get("documentId"));
        UUID selfieDocumentId = body.get("selfieDocumentId") != null
            ? UUID.fromString(body.get("selfieDocumentId")) : null;
        return ResponseEntity.ok(kycService.aiParse(documentId, selfieDocumentId, user.getIdentityId()));
    }

    @PostMapping("/resubmit")
    public ResponseEntity<Map<String, Object>> resubmit(
            @RequestParam("file") MultipartFile file,
            @RequestParam("documentType") String documentType,
            @RequestParam(value = "message", required = false) String message,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(
            kycService.resubmit(file, documentType, message, user.getIdentityId(), user.getAccountId()));
    }
}
