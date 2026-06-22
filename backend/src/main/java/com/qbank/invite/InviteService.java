package com.qbank.invite;

import com.qbank.domain.AccountMembership;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountMembershipRepository;
import com.qbank.security.CustomerUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InviteService {

    private final InviteRepository inviteRepository;
    private final AccountMembershipRepository membershipRepository;

    @Value("${app.invite.expiry-hours:72}")
    private long inviteExpiryHours;

    private void assertOwnerOrAdmin(UUID accountId, CustomerUserDetails principal) {
        AccountMembership m = membershipRepository
                .findByAccountIdAndIdentityId(accountId, principal.getIdentityId())
                .filter(mem -> "active".equals(mem.getStatus()))
                .orElseThrow(() -> QBankException.forbidden("FORBIDDEN", "No access to this account"));
        if (!"owner".equals(m.getRole()) && !"admin".equals(m.getRole())) {
            throw QBankException.forbidden("FORBIDDEN", "Insufficient permissions");
        }
    }

    private String generateToken() {
        byte[] bytes = new byte[48];
        new SecureRandom().nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    @Transactional
    public Map<String, Object> createInvite(UUID accountId, CustomerUserDetails principal, CreateInviteRequest req) {
        assertOwnerOrAdmin(accountId, principal);

        Invite invite = Invite.builder()
                .id(UUID.randomUUID())
                .token(generateToken())
                .clientId(principal.getClientId() != null ? principal.getClientId().toString() : null)
                .accountId(accountId)
                .invitedByIdentityId(principal.getIdentityId())
                .email(req.getEmail())
                .role(req.getRole() != null ? req.getRole() : "member")
                .expiresAt(Instant.now().plus(inviteExpiryHours, ChronoUnit.HOURS))
                .build();
        inviteRepository.save(invite);

        return toDto(invite);
    }

    public List<Map<String, Object>> listInvites(UUID accountId, CustomerUserDetails principal) {
        assertOwnerOrAdmin(accountId, principal);
        return inviteRepository.findByAccountIdAndAcceptedAtIsNull(accountId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    @Transactional
    public void revokeInvite(UUID accountId, UUID inviteId, CustomerUserDetails principal) {
        assertOwnerOrAdmin(accountId, principal);
        Invite invite = inviteRepository.findById(inviteId)
                .orElseThrow(() -> QBankException.notFound("INVITE_NOT_FOUND", "Invite not found"));
        if (!invite.getAccountId().equals(accountId)) {
            throw QBankException.forbidden("FORBIDDEN", "Invite does not belong to this account");
        }
        inviteRepository.delete(invite);
    }

    private Map<String, Object> toDto(Invite invite) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", invite.getId().toString());
        dto.put("accountId", invite.getAccountId().toString());
        dto.put("email", invite.getEmail());
        dto.put("role", invite.getRole());
        dto.put("token", invite.getToken());
        dto.put("expiresAt", invite.getExpiresAt().toString());
        dto.put("acceptedAt", invite.getAcceptedAt() != null ? invite.getAcceptedAt().toString() : null);
        dto.put("createdAt", invite.getCreatedAt() != null ? invite.getCreatedAt().toString() : null);
        return dto;
    }
}
