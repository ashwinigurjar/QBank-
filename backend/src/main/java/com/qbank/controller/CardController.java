package com.qbank.controller;

import com.qbank.domain.Card;
import com.qbank.dto.card.IssueCardRequest;
import com.qbank.dto.card.SetPinRequest;
import com.qbank.dto.card.UpdateCardRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountRepository;
import com.qbank.repository.CardRepository;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.CardService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/cards")
@RequiredArgsConstructor
public class CardController {

    private final CardService cardService;
    private final CardRepository cardRepository;
    private final AccountRepository accountRepository;

    private UUID resolveAccountId(CustomerUserDetails user) {
        if (user.getAccountId() != null) return user.getAccountId();
        var accounts = accountRepository.findByIdentityId(user.getIdentityId());
        if (accounts.isEmpty()) throw new QBankException("No account found", HttpStatus.NOT_FOUND);
        return accounts.get(0).getId();
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getCards(
            @AuthenticationPrincipal CustomerUserDetails user) {
        List<Card> cards = cardRepository.findByClientId(user.getClientId());
        return ResponseEntity.ok(Map.of("cards", cards));
    }

    @PostMapping
    public ResponseEntity<Card> issueCard(
            @Valid @RequestBody IssueCardRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UUID accountId = resolveAccountId(user);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(cardService.issueCard(request, accountId, user.getClientId()));
    }

    @GetMapping("/{cardId}")
    public ResponseEntity<Card> getCard(
            @PathVariable UUID cardId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(cardService.getCard(cardId, user.getClientId()));
    }

    @PutMapping("/{cardId}/freeze")
    public ResponseEntity<Card> freezeCard(
            @PathVariable UUID cardId,
            @RequestBody Map<String, Boolean> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        Boolean frozen = body.get("frozen");
        String newStatus = Boolean.TRUE.equals(frozen) ? "frozen" : "active";
        return ResponseEntity.ok(cardService.setCardStatus(cardId, newStatus, user.getClientId()));
    }

    @PutMapping("/{cardId}/cancel")
    public ResponseEntity<Map<String, Object>> cancelCard(
            @PathVariable UUID cardId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        cardService.cancelCard(cardId, user.getClientId());
        return ResponseEntity.ok(Map.of("message", "Card cancelled successfully"));
    }

    @PutMapping("/{cardId}/limits")
    public ResponseEntity<Card> updateLimits(
            @PathVariable UUID cardId,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal CustomerUserDetails user) {
        UpdateCardRequest req = new UpdateCardRequest();
        if (body.containsKey("dailyLimit"))
            req.setDailyLimit(new BigDecimal(body.get("dailyLimit").toString()));
        if (body.containsKey("monthlyLimit"))
            req.setMonthlyLimit(new BigDecimal(body.get("monthlyLimit").toString()));
        return ResponseEntity.ok(cardService.updateCard(cardId, req, user.getClientId()));
    }

    @PostMapping("/{cardId}/freeze")
    public ResponseEntity<Card> freezeCardLegacy(
            @PathVariable UUID cardId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(cardService.setCardStatus(cardId, "frozen", user.getClientId()));
    }

    @PostMapping("/{cardId}/unfreeze")
    public ResponseEntity<Card> unfreezeCardLegacy(
            @PathVariable UUID cardId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(cardService.setCardStatus(cardId, "active", user.getClientId()));
    }

    @DeleteMapping("/{cardId}")
    public ResponseEntity<Void> cancelCardDelete(
            @PathVariable UUID cardId,
            @AuthenticationPrincipal CustomerUserDetails user) {
        cardService.cancelCard(cardId, user.getClientId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{cardId}/pin")
    public ResponseEntity<Map<String, Object>> setPin(
            @PathVariable UUID cardId,
            @Valid @RequestBody SetPinRequest request,
            @AuthenticationPrincipal CustomerUserDetails user) {
        cardService.setPin(cardId, request.getPin(), user.getClientId());
        return ResponseEntity.ok(Map.of("message", "PIN set successfully"));
    }

    @GetMapping("/{cardId}/transactions")
    public ResponseEntity<Object> getCardTransactions(
            @PathVariable UUID cardId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal CustomerUserDetails user) {
        return ResponseEntity.ok(cardService.getCardTransactions(cardId, user.getClientId(), page, size));
    }
}
