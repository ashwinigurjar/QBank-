package com.qbank.service;

import com.qbank.domain.AuditLog;
import com.qbank.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public void log(UUID clientId, UUID accountId, String action, String entity,
                    UUID entityId, String details, String ipAddress) {
        AuditLog entry = AuditLog.builder()
            .clientId(clientId)
            .actionType(action)
            .targetType(entity)
            .targetId(entityId != null ? entityId.toString() : null)
            .detail(details != null ? Map.of("details", details) : null)
            .ipAddress(ipAddress)
            .build();
        auditLogRepository.save(entry);
    }

    public Map<String, Object> listLogs(UUID clientId, int page, int size) {
        var pageable = org.springframework.data.domain.PageRequest.of(page, size,
            org.springframework.data.domain.Sort.by("createdAt").descending());
        var result = auditLogRepository.findByClientIdOrderByCreatedAtDesc(clientId, pageable);
        return Map.of(
            "logs", result.getContent(),
            "total", result.getTotalElements(),
            "page", page,
            "size", size
        );
    }

    public Map<String, Object> listAllLogs(int page, int size) {
        var pageable = org.springframework.data.domain.PageRequest.of(page, size,
            org.springframework.data.domain.Sort.by("createdAt").descending());
        var result = auditLogRepository.findAll(pageable);
        return Map.of(
            "logs", result.getContent(),
            "total", result.getTotalElements(),
            "page", page,
            "size", size
        );
    }
}
