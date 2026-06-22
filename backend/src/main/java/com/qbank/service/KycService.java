package com.qbank.service;

import com.qbank.domain.KycDocument;
import com.qbank.dto.kyc.KycSubmitRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountRepository;
import com.qbank.repository.KycApplicationRepository;
import com.qbank.repository.KycDocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class KycService {

    private static final UUID DEMO_BANK_ID =
            UUID.fromString("11111111-1111-1111-1111-111111111111");

    private final KycDocumentRepository kycDocumentRepository;
    private final KycApplicationRepository kycApplicationRepository;
    private final AccountRepository accountRepository;
    private final MinioService minioService;

    public Map<String, Object> getStatus(UUID identityId) {
        List<KycDocument> documents = kycDocumentRepository.findByIdentityId(identityId);

        // If account was directly approved (e.g. no docs uploaded), reflect that
        boolean accountApproved = accountRepository.findByIdentityId(identityId).stream()
            .anyMatch(a -> "active".equals(a.getStatus()) || "approved".equals(a.getStatus()));

        String status;
        String adminNote = null;

        if (accountApproved && documents.stream().allMatch(d -> "approved".equals(d.getStatus()))) {
            status = "approved";
        } else if (documents.isEmpty()) {
            status = accountApproved ? "approved" : "pending";
        } else if (documents.stream().anyMatch(d -> "rejected".equals(d.getStatus()))) {
            status = "rejected";
            adminNote = documents.stream()
                .filter(d -> "rejected".equals(d.getStatus()) && d.getReviewNotes() != null)
                .map(KycDocument::getReviewNotes)
                .findFirst().orElse(null);
        } else if (documents.stream().allMatch(d -> "approved".equals(d.getStatus()))) {
            status = "approved";
        } else if (documents.stream().anyMatch(d -> "flagged".equals(d.getStatus()))) {
            status = "flagged";
            adminNote = documents.stream()
                .filter(d -> "flagged".equals(d.getStatus()) && d.getReviewNotes() != null)
                .map(KycDocument::getReviewNotes)
                .findFirst().orElse(null);
        } else if (documents.stream().anyMatch(d -> "action_required".equals(d.getStatus()))) {
            status = "action_required";
            adminNote = documents.stream()
                .filter(d -> "action_required".equals(d.getStatus()) && d.getReviewNotes() != null)
                .map(KycDocument::getReviewNotes)
                .findFirst().orElse(null);
        } else {
            status = "under_review";
        }

        String customerFacingStatus = switch (status) {
            case "approved" -> "Approved";
            case "rejected" -> "Application Closed";
            case "flagged" -> "Flagged for Review";
            case "action_required" -> "Action Required";
            case "under_review" -> "Under Review";
            default -> "Application Submitted";
        };

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("status", status);
        result.put("customerFacingStatus", customerFacingStatus);
        result.put("adminNote", adminNote);
        result.put("reference", "KYC-" + identityId.toString().substring(0, 8).toUpperCase());
        result.put("documentsSubmitted", documents.size());
        result.put("documentsApproved", documents.stream().filter(d -> "approved".equals(d.getStatus())).count());
        result.put("documentsPending", documents.stream().filter(d -> "pending".equals(d.getStatus())).count());
        return result;
    }

    public Map<String, Object> getStatus(UUID identityId, UUID accountId) {
        return getStatus(identityId);
    }

    public List<KycDocument> getDocuments(UUID identityId) {
        return kycDocumentRepository.findByIdentityId(identityId);
    }

    @Transactional
    public Map<String, Object> uploadDocument(MultipartFile file, String documentType,
                                               UUID applicationId, UUID identityId) {
        UUID resolvedAppId = (applicationId != null
                && kycApplicationRepository.existsById(applicationId))
                ? applicationId : null;

        String fileRef = minioService.uploadFile(file, "kyc/" + identityId);
        KycDocument document = KycDocument.builder()
            .clientId(DEMO_BANK_ID)
            .identityId(identityId)
            .applicationId(resolvedAppId)
            .documentType(documentType)
            .fileRef(fileRef)
            .status("pending")
            .build();
        KycDocument saved = kycDocumentRepository.save(document);
        return Map.of("documentId", saved.getId(), "fileRef", fileRef, "status", "pending");
    }

    public Map<String, Object> getDocumentDownloadUrl(UUID documentId, UUID identityId) {
        KycDocument document = kycDocumentRepository.findByIdAndIdentityId(documentId, identityId)
            .orElseThrow(() -> new QBankException("Document not found", HttpStatus.NOT_FOUND));
        String url = minioService.getPresignedUrl(document.getFileRef());
        return Map.of("downloadUrl", url, "expiresIn", "1 hour");
    }

    @Transactional
    public Map<String, Object> submit(KycSubmitRequest request, UUID identityId, UUID accountId) {
        return Map.of("applicationId", UUID.randomUUID(), "reference",
            "KYC-" + identityId.toString().substring(0, 8).toUpperCase(), "status", "submitted");
    }

    @Transactional
    public Map<String, Object> resubmit(MultipartFile file, String documentType,
                                         String message, UUID identityId, UUID accountId) {
        String fileRef = minioService.uploadFile(file, "kyc/" + identityId);
        KycDocument document = KycDocument.builder()
            .clientId(DEMO_BANK_ID)
            .identityId(identityId)
            .documentType(documentType)
            .fileRef(fileRef)
            .status("pending")
            .build();
        kycDocumentRepository.save(document);
        return Map.of("status", "resubmitted", "message", message != null ? message : "");
    }

    public Map<String, Object> aiParse(UUID documentId, UUID selfieDocumentId, UUID identityId) {
        KycDocument document = kycDocumentRepository.findByIdAndIdentityId(documentId, identityId)
            .orElseThrow(() -> new QBankException("Document not found", HttpStatus.NOT_FOUND));
        return Map.of(
            "documentId", documentId,
            "parsedData", Map.of("documentType", document.getDocumentType(), "status", "parsed"),
            "confidence", 0.95
        );
    }
}
