package com.qbank.service;

import com.qbank.domain.AuditLog;
import com.qbank.entity.SanctionCheck;
import com.qbank.exception.QBankException;
import com.qbank.repository.AuditLogRepository;
import com.qbank.repository.SanctionCheckRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ComplianceService {

    private final AuditLogRepository auditLogRepository;
    private final SanctionCheckRepository sanctionCheckRepository;

    public Map<String, Object> getAuditLogs(Pageable pageable, String entityType) {
        Page<AuditLog> page = entityType != null
            ? auditLogRepository.findByTargetTypeOrderByCreatedAtDesc(entityType, pageable)
            : auditLogRepository.findAll(pageable);

        return Map.of(
            "logs", page.getContent().stream().map(this::auditToMap).toList(),
            "totalElements", page.getTotalElements(),
            "totalPages", page.getTotalPages()
        );
    }

    @Transactional
    public Map<String, Object> runSanctionCheck(UUID clientId, String name, String country) {
        // Simulated sanction screening
        boolean flagged = name.toLowerCase().contains("test-sanction");
        String result = flagged ? "FLAGGED" : "CLEAR";

        SanctionCheck check = SanctionCheck.builder()
            .clientId(clientId)
            .name(name)
            .country(country)
            .result(result)
            .flagged(flagged)
            .build();
        check = sanctionCheckRepository.save(check);

        return Map.of(
            "checkId", check.getId(),
            "name", name,
            "country", country,
            "result", result,
            "flagged", flagged,
            "checkedAt", check.getCreatedAt()
        );
    }

    public Map<String, Object> getSanctionChecks(UUID clientId, Pageable pageable) {
        Page<SanctionCheck> page = sanctionCheckRepository.findByClientIdOrderByCreatedAtDesc(clientId, pageable);
        return Map.of(
            "checks", page.getContent().stream().map(this::sanctionToMap).toList(),
            "totalElements", page.getTotalElements(),
            "totalPages", page.getTotalPages()
        );
    }

    @Transactional
    public void logAuditEvent(UUID actorId, String actorRole, String action,
                               String entityType, UUID entityId, Map<String, Object> metadata) {
        AuditLog log = AuditLog.builder()
            .adminId(actorId)
            .actorRole(actorRole)
            .actionType(action)
            .targetType(entityType)
            .targetId(entityId != null ? entityId.toString() : null)
            .detail(metadata)
            .build();
        auditLogRepository.save(log);
    }

    private Map<String, Object> auditToMap(AuditLog log) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("logId", log.getId());
        map.put("actorId", log.getAdminId());
        map.put("actorRole", log.getActorRole());
        map.put("action", log.getActionType());
        map.put("entityType", log.getTargetType());
        map.put("entityId", log.getTargetId());
        map.put("metadata", log.getDetail());
        map.put("createdAt", log.getCreatedAt());
        return map;
    }

    private Map<String, Object> sanctionToMap(SanctionCheck check) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("checkId", check.getId());
        map.put("name", check.getName());
        map.put("country", check.getCountry());
        map.put("result", check.getResult());
        map.put("flagged", check.isFlagged());
        map.put("createdAt", check.getCreatedAt());
        return map;
    }
}
