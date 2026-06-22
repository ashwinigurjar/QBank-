package com.qbank.controller;

import com.qbank.dto.*;
import com.qbank.security.JwtUserDetails;
import com.qbank.service.ClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/clients")
@RequiredArgsConstructor
public class ClientController {

    private final ClientService clientService;

    @GetMapping("/me")
    public ResponseEntity<Object> getMyProfile(@AuthenticationPrincipal JwtUserDetails userDetails) {
        return ResponseEntity.ok(clientService.getClientByUserId(userDetails.getUserId()));
    }

    @PutMapping("/me")
    public ResponseEntity<Object> updateMyProfile(@AuthenticationPrincipal JwtUserDetails userDetails,
                                                   @Valid @RequestBody UpdateClientRequest request) {
        return ResponseEntity.ok(clientService.updateClient(userDetails.getClientId(), request));
    }

    @GetMapping("/me/accounts")
    public ResponseEntity<Object> listMyAccounts(@AuthenticationPrincipal JwtUserDetails userDetails) {
        return ResponseEntity.ok(clientService.listAccounts(userDetails.getClientId()));
    }

    @PostMapping("/me/accounts")
    public ResponseEntity<Object> createAccount(@AuthenticationPrincipal JwtUserDetails userDetails,
                                                 @Valid @RequestBody CreateAccountRequest request) {
        return ResponseEntity.status(201)
            .body(clientService.createAccount(userDetails.getClientId(), request));
    }

    @GetMapping("/me/accounts/{accountId}")
    public ResponseEntity<Object> getAccount(@AuthenticationPrincipal JwtUserDetails userDetails,
                                              @PathVariable UUID accountId) {
        return ResponseEntity.ok(clientService.getAccount(accountId, userDetails.getClientId()));
    }

    @PutMapping("/me/accounts/{accountId}")
    public ResponseEntity<Object> updateAccount(@AuthenticationPrincipal JwtUserDetails userDetails,
                                                 @PathVariable UUID accountId,
                                                 @Valid @RequestBody UpdateAccountRequest request) {
        return ResponseEntity.ok(clientService.updateAccount(accountId, userDetails.getClientId(), request));
    }
}
