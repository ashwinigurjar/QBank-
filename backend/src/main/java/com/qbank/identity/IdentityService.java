package com.qbank.identity;

import com.qbank.domain.Identity;
import com.qbank.exception.QBankException;
import com.qbank.repository.IdentityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class IdentityService {

    private final IdentityRepository identityRepository;

    public Map<String, Object> getMe(UUID identityId) {
        Identity identity = identityRepository.findById(identityId)
                .orElseThrow(() -> QBankException.notFound("IDENTITY_NOT_FOUND", "Identity not found"));
        return toDto(identity);
    }

    @Transactional
    public Map<String, Object> updateMe(UUID identityId, UpdateProfileRequest req) {
        Identity identity = identityRepository.findById(identityId)
                .orElseThrow(() -> QBankException.notFound("IDENTITY_NOT_FOUND", "Identity not found"));

        if (req.getFirstName() != null) identity.setFirstName(req.getFirstName());
        if (req.getLastName() != null) identity.setLastName(req.getLastName());
        if (req.getPhone() != null) identity.setPhoneNumber(req.getPhone());

        identityRepository.save(identity);
        return toDto(identity);
    }

    private Map<String, Object> toDto(Identity identity) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", identity.getId().toString());
        dto.put("email", identity.getEmail());
        dto.put("firstName", identity.getFirstName());
        dto.put("lastName", identity.getLastName());
        dto.put("phone", identity.getPhoneNumber());
        dto.put("createdAt", identity.getCreatedAt() != null ? identity.getCreatedAt().toString() : null);
        return dto;
    }
}
