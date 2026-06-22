package com.qbank.invite;

import com.qbank.security.CustomerUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/accounts/{accountId}/invites")
@RequiredArgsConstructor
public class InviteController {

    private final InviteService inviteService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> createInvite(
            @PathVariable UUID accountId,
            @AuthenticationPrincipal CustomerUserDetails principal,
            @Valid @RequestBody CreateInviteRequest req) {
        return ResponseEntity.status(201).body(inviteService.createInvite(accountId, principal, req));
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listInvites(
            @PathVariable UUID accountId,
            @AuthenticationPrincipal CustomerUserDetails principal) {
        return ResponseEntity.ok(inviteService.listInvites(accountId, principal));
    }

    @DeleteMapping("/{inviteId}")
    public ResponseEntity<Void> revokeInvite(
            @PathVariable UUID accountId,
            @PathVariable UUID inviteId,
            @AuthenticationPrincipal CustomerUserDetails principal) {
        inviteService.revokeInvite(accountId, inviteId, principal);
        return ResponseEntity.noContent().build();
    }
}
