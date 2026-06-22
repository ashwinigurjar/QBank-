package com.qbank.controller;

import com.qbank.domain.AccountMembership;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountMembershipRepository;
import com.qbank.repository.AccountRepository;
import com.qbank.repository.IdentityRepository;
import com.qbank.security.CustomerUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/team")
@RequiredArgsConstructor
public class TeamController {

    private final AccountMembershipRepository membershipRepository;
    private final AccountRepository accountRepository;
    private final IdentityRepository identityRepository;

    private UUID resolveAccountId(CustomerUserDetails user) {
        if (user.getAccountId() != null) return user.getAccountId();
        var accounts = accountRepository.findByIdentityId(user.getIdentityId());
        if (accounts.isEmpty()) throw new QBankException("No account found", HttpStatus.NOT_FOUND);
        return accounts.get(0).getId();
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getTeamMembers(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        List<AccountMembership> memberships = membershipRepository
            .findByClientIdAndAccountId(user.getClientId(), accountId);

        List<Map<String, Object>> members = memberships.stream()
            .filter(m -> "active".equals(m.getStatus()))
            .map(m -> {
                Map<String, Object> mm = new LinkedHashMap<>();
                mm.put("membershipId", m.getId().toString());
                mm.put("identityId", m.getIdentityId().toString());
                mm.put("role", m.getRole());
                mm.put("status", m.getStatus());
                mm.put("joinedAt", m.getJoinedAt() != null ? m.getJoinedAt().toString() : null);
                identityRepository.findById(m.getIdentityId()).ifPresent(id -> {
                    mm.put("name", id.getFirstName() + " " + id.getLastName());
                    mm.put("email", id.getEmail());
                });
                return mm;
            }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("members", members));
    }

    @PostMapping("/invite")
    public ResponseEntity<Map<String, Object>> inviteMember(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        String email = body.get("email");
        String role = body.getOrDefault("role", "viewer");
        if (email == null) throw new QBankException("email is required", HttpStatus.BAD_REQUEST);

        var existing = identityRepository.findByClientIdAndEmail(user.getClientId(), email);
        UUID invitedIdentityId = existing.map(id -> id.getId()).orElse(UUID.randomUUID());

        AccountMembership membership = AccountMembership.builder()
            .clientId(user.getClientId())
            .identityId(invitedIdentityId)
            .accountId(accountId)
            .role(role)
            .status("invited")
            .invitedBy(user.getIdentityId())
            .invitedAt(Instant.now())
            .build();
        membership = membershipRepository.save(membership);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "inviteId", membership.getId().toString(),
            "email", email,
            "status", "invited"
        ));
    }

    @PutMapping("/{membershipId}/role")
    public ResponseEntity<Map<String, Object>> updateRole(
            @PathVariable UUID membershipId,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        AccountMembership membership = membershipRepository.findById(membershipId)
            .filter(m -> m.getClientId().equals(user.getClientId()))
            .orElseThrow(() -> new QBankException("Membership not found", HttpStatus.NOT_FOUND));
        String newRole = body.get("role");
        if (newRole != null) membership.setRole(newRole);
        membershipRepository.save(membership);
        return ResponseEntity.ok(Map.of("membershipId", membershipId.toString(), "role", membership.getRole()));
    }

    @DeleteMapping("/{membershipId}")
    public ResponseEntity<Map<String, Object>> removeMember(
            @PathVariable UUID membershipId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        AccountMembership membership = membershipRepository.findById(membershipId)
            .filter(m -> m.getClientId().equals(user.getClientId()))
            .orElseThrow(() -> new QBankException("Membership not found", HttpStatus.NOT_FOUND));
        membershipRepository.delete(membership);
        return ResponseEntity.ok(Map.of("message", "Member removed successfully"));
    }

    @GetMapping("/invites")
    public ResponseEntity<Map<String, Object>> getPendingInvites(
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        List<AccountMembership> invites = membershipRepository
            .findByClientIdAndAccountIdAndStatus(user.getClientId(), accountId, "invited");
        List<Map<String, Object>> result = invites.stream().map(m -> {
            Map<String, Object> mm = new LinkedHashMap<>();
            mm.put("id", m.getId().toString());
            mm.put("identityId", m.getIdentityId().toString());
            mm.put("role", m.getRole());
            mm.put("invitedAt", m.getInvitedAt() != null ? m.getInvitedAt().toString() : null);
            identityRepository.findById(m.getIdentityId()).ifPresent(id -> mm.put("email", id.getEmail()));
            return mm;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(Map.of("invites", result));
    }

    @DeleteMapping("/invites/{inviteId}")
    public ResponseEntity<Map<String, Object>> cancelInvite(
            @PathVariable UUID inviteId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        AccountMembership membership = membershipRepository.findById(inviteId)
            .filter(m -> m.getClientId().equals(user.getClientId()) && "invited".equals(m.getStatus()))
            .orElseThrow(() -> new QBankException("Invite not found", HttpStatus.NOT_FOUND));
        membershipRepository.delete(membership);
        return ResponseEntity.ok(Map.of("message", "Invite cancelled"));
    }
}
