package com.qbank.controller;

import com.qbank.domain.SupportMessage;
import com.qbank.domain.SupportTicket;
import com.qbank.dto.support.SupportMessageRequest;
import com.qbank.dto.support.SupportTicketRequest;
import com.qbank.service.SupportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
public class SupportController {

    private final SupportService supportService;

    @GetMapping("/tickets")
    public ResponseEntity<List<SupportTicket>> getTickets(@AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(supportService.getTickets(clientId));
    }

    @PostMapping("/tickets")
    public ResponseEntity<SupportTicket> createTicket(
            @Valid @RequestBody SupportTicketRequest request,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(supportService.createTicket(request, clientId));
    }

    @GetMapping("/tickets/{ticketId}")
    public ResponseEntity<SupportTicket> getTicket(
            @PathVariable UUID ticketId,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(supportService.getTicket(ticketId, clientId));
    }

    @GetMapping("/tickets/{ticketId}/messages")
    public ResponseEntity<List<SupportMessage>> getMessages(
            @PathVariable UUID ticketId,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(supportService.getMessages(ticketId, clientId));
    }

    @PostMapping("/tickets/{ticketId}/messages")
    public ResponseEntity<SupportMessage> addMessage(
            @PathVariable UUID ticketId,
            @Valid @RequestBody SupportMessageRequest request,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(supportService.addMessage(ticketId, request, clientId));
    }

    @PostMapping("/tickets/{ticketId}/close")
    public ResponseEntity<SupportTicket> closeTicket(
            @PathVariable UUID ticketId,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(supportService.closeTicket(ticketId, clientId));
    }
}
