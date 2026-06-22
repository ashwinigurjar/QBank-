package com.qbank.controller;

import com.qbank.domain.Account;
import com.qbank.domain.Identity;
import com.qbank.domain.KycDocument;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountRepository;
import com.qbank.repository.IdentityRepository;
import com.qbank.repository.KycDocumentRepository;
import com.qbank.security.AdminUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/kyc")
@RequiredArgsConstructor
public class AdminKycController {

    private static final UUID DEMO_CLIENT_ID =
        UUID.fromString("11111111-1111-1111-1111-111111111111");

    private final KycDocumentRepository kycDocumentRepository;
    private final IdentityRepository identityRepository;
    private final AccountRepository accountRepository;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listApplications() {
        List<KycDocument> allDocs = kycDocumentRepository.findByClientId(DEMO_CLIENT_ID);

        // Group by identityId — each identity = one application row
        Map<UUID, List<KycDocument>> grouped = allDocs.stream()
            .filter(d -> d.getIdentityId() != null)
            .collect(Collectors.groupingBy(KycDocument::getIdentityId));

        List<Map<String, Object>> applications = grouped.entrySet().stream().map(entry -> {
            UUID identityId = entry.getKey();
            List<KycDocument> docs = entry.getValue();

            Identity identity = identityRepository.findById(identityId).orElse(null);

            // Derive overall status from documents
            String overallStatus;
            if (docs.stream().anyMatch(d -> "rejected".equals(d.getStatus()))) {
                overallStatus = "Rejected";
            } else if (docs.stream().allMatch(d -> "approved".equals(d.getStatus()))) {
                overallStatus = "Approved";
            } else if (docs.stream().anyMatch(d -> "under_review".equals(d.getStatus()))) {
                overallStatus = "Under Review";
            } else if (docs.stream().anyMatch(d -> "flagged".equals(d.getStatus()))) {
                overallStatus = "Flagged";
            } else if (docs.stream().anyMatch(d -> "action_required".equals(d.getStatus()))) {
                overallStatus = "Action Required";
            } else {
                overallStatus = "Pending";
            }

            // Earliest document submission = application submitted date
            String submittedAt = docs.stream()
                .map(KycDocument::getCreatedAt)
                .filter(Objects::nonNull)
                .min(Comparator.naturalOrder())
                .map(Instant::toString)
                .orElse(Instant.now().toString());

            String name = identity != null
                ? identity.getFirstName() + " " + identity.getLastName()
                : "Unknown";
            String email = identity != null ? identity.getEmail() : "";
            String phone = identity != null ? identity.getPhoneNumber() : "";
            String dob = identity != null && identity.getDateOfBirth() != null
                ? identity.getDateOfBirth().toString() : "";

            List<Map<String, Object>> docList = docs.stream().map(doc -> {
                Map<String, Object> d = new LinkedHashMap<>();
                d.put("id", doc.getId().toString());
                d.put("documentType", doc.getDocumentType());
                d.put("documentNumber", doc.getDocumentNumber());
                d.put("issuingCountry", doc.getIssuingCountry());
                d.put("expiryDate", doc.getExpiryDate() != null ? doc.getExpiryDate().toString() : null);
                d.put("status", doc.getStatus());
                d.put("reviewNotes", doc.getReviewNotes());
                d.put("fileRef", doc.getFileRef());
                d.put("createdAt", doc.getCreatedAt() != null ? doc.getCreatedAt().toString() : null);
                return d;
            }).collect(Collectors.toList());

            Map<String, Object> app = new LinkedHashMap<>();
            app.put("id", identityId.toString());
            app.put("identityId", identityId.toString());
            app.put("name", name);
            app.put("email", email);
            app.put("phone", phone);
            app.put("dob", dob);
            app.put("type", "Personal");
            app.put("nationality", "");
            app.put("address", "");
            app.put("status", overallStatus);
            app.put("risk", 0);
            app.put("submitted", submittedAt);
            app.put("documents", docList);
            return app;
        })
        .sorted(Comparator.comparing(m -> m.get("submitted").toString(), Comparator.reverseOrder()))
        .collect(Collectors.toList());

        return ResponseEntity.ok(applications);
    }

    @PatchMapping("/applications/{identityId}/review")
    public ResponseEntity<Map<String, Object>> reviewApplication(
            @PathVariable UUID identityId,
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal AdminUserDetails adminUser) {

        String action = request.get("action");
        String notes = request.get("notes");

        if (adminUser == null) {
            throw new QBankException("Authentication required", HttpStatus.UNAUTHORIZED);
        }

        List<KycDocument> docs = kycDocumentRepository.findByClientIdAndIdentityId(DEMO_CLIENT_ID, identityId);
        if (docs.isEmpty()) {
            throw new QBankException("Application not found", HttpStatus.NOT_FOUND);
        }

        String newStatus = switch (action == null ? "" : action) {
            case "approve"       -> "approved";
            case "reject"        -> "rejected";
            case "flag"          -> "flagged";
            case "review"        -> "under_review";
            case "request-info"  -> "action_required";
            case "forward-l2"    -> "under_review";
            default -> throw new QBankException("Invalid action", HttpStatus.BAD_REQUEST);
        };

        for (KycDocument doc : docs) {
            doc.setStatus(newStatus);
            doc.setReviewedBy(adminUser.getAdminId());
            doc.setReviewedAt(Instant.now());
            doc.setReviewNotes(notes);
            kycDocumentRepository.save(doc);
        }

        // Sync Account.status so customer login/dashboard reflect the decision.
        // Account table only allows: pending_kyc, active, frozen, closed.
        if ("approved".equals(newStatus) || "rejected".equals(newStatus)) {
            String accountStatus = "approved".equals(newStatus) ? "active" : "closed";
            List<Account> accounts = accountRepository.findByIdentityId(identityId);
            for (Account account : accounts) {
                account.setStatus(accountStatus);
                accountRepository.save(account);
            }
        }

        return ResponseEntity.ok(Map.of(
            "identityId", identityId,
            "status", newStatus,
            "documentsUpdated", docs.size()
        ));
    }

    @PatchMapping("/documents/{documentId}/review")
    public ResponseEntity<Map<String, Object>> reviewDocument(
            @PathVariable UUID documentId,
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal AdminUserDetails adminUser) {

        if (adminUser == null) {
            throw new QBankException("Authentication required", HttpStatus.UNAUTHORIZED);
        }

        String action = request.get("action");
        String notes = request.get("notes");

        KycDocument doc = kycDocumentRepository.findByIdAndClientId(documentId, DEMO_CLIENT_ID)
            .orElseThrow(() -> new QBankException("Document not found", HttpStatus.NOT_FOUND));

        switch (action == null ? "" : action) {
            case "approve" -> doc.setStatus("approved");
            case "reject"  -> doc.setStatus("rejected");
            case "flag"    -> doc.setStatus("flagged");
            case "review"  -> doc.setStatus("under_review");
            default -> throw new QBankException("Invalid action", HttpStatus.BAD_REQUEST);
        }

        doc.setReviewedBy(adminUser.getAdminId());
        doc.setReviewedAt(Instant.now());
        doc.setReviewNotes(notes);
        kycDocumentRepository.save(doc);

        return ResponseEntity.ok(Map.of("documentId", documentId, "status", doc.getStatus()));
    }
}
