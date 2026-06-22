package com.qbank.service;

import com.qbank.domain.AuditLog;
import com.qbank.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(UUID clientId, UUID adminId, String actionType, String targetType, String targetId,
                    Map<String, Object> detail, String ipAddress) {
        AuditLog entry = AuditLog.builder()
            .clientId(clientId)
            .adminId(adminId)
            .actionType(actionType)
            .targetType(targetType)
            .targetId(targetId)
            .detail(detail)
            .ipAddress(ipAddress)
            .build();
        auditLogRepository.save(entry);
        log.debug("Audit log: {} {} {} by {}", actionType, targetType, targetId, adminId);
    }
}
