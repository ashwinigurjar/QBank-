package com.qbank.service;

import com.qbank.domain.Card;
import com.qbank.domain.CurrencyAccount;
import com.qbank.domain.Transaction;
import com.qbank.dto.card.IssueCardRequest;
import com.qbank.dto.card.UpdateCardRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.CardRepository;
import com.qbank.repository.CurrencyAccountRepository;
import com.qbank.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final CurrencyAccountRepository currencyAccountRepository;
    private final TransactionRepository transactionRepository;
    private final PasswordEncoder passwordEncoder;

    public List<Card> getCards(UUID accountId, UUID clientId) {
        return cardRepository.findByAccountIdAndClientId(accountId, clientId);
    }

    @Transactional
    public Card issueCard(IssueCardRequest request, UUID accountId, UUID clientId) {
        CurrencyAccount ca = currencyAccountRepository
            .findByIdAndClientId(request.getCurrencyAccountId(), clientId)
            .filter(c -> c.getAccountId().equals(accountId))
            .orElseThrow(() -> new QBankException("Currency account not found", HttpStatus.NOT_FOUND));

        // Generate masked card number
        String last4 = String.format("%04d", (int)(Math.random() * 10000));
        String maskedNumber = "****-****-****-" + last4;

        Card card = Card.builder()
            .accountId(accountId)
            .clientId(clientId)
            .currencyAccountId(request.getCurrencyAccountId())
            .cardType(request.getCardType())
            .cardNetwork(request.getCardNetwork())
            .maskedNumber(maskedNumber)
            .expiryDate(LocalDate.now().plusYears(3))
            .alias(request.getAlias())
            .status("active")
            .build();

        return cardRepository.save(card);
    }

    public Card getCard(UUID cardId, UUID clientId) {
        return cardRepository.findByIdAndClientId(cardId, clientId)
            .orElseThrow(() -> new QBankException("Card not found", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public Card updateCard(UUID cardId, UpdateCardRequest request, UUID clientId) {
        Card card = getCard(cardId, clientId);

        if ("cancelled".equals(card.getStatus())) {
            throw new QBankException("Cannot update a cancelled card", HttpStatus.BAD_REQUEST);
        }

        if (request.getStatus() != null) {
            if ("cancelled".equals(request.getStatus()) && !"cancelled".equals(card.getStatus())) {
                card.setStatus(request.getStatus());
            } else if (!"cancelled".equals(request.getStatus())) {
                card.setStatus(request.getStatus());
            }
        }
        if (request.getDailyLimit() != null) card.setDailyLimit(request.getDailyLimit());
        if (request.getMonthlyLimit() != null) card.setMonthlyLimit(request.getMonthlyLimit());
        if (request.getAlias() != null) card.setAlias(request.getAlias());

        return cardRepository.save(card);
    }

    @Transactional
    public void cancelCard(UUID cardId, UUID clientId) {
        Card card = getCard(cardId, clientId);
        card.setStatus("cancelled");
        cardRepository.save(card);
    }

    @Transactional
    public Card setCardStatus(UUID cardId, String status, UUID clientId) {
        Card card = getCard(cardId, clientId);
        if ("cancelled".equals(card.getStatus())) {
            throw new QBankException("Cannot modify a cancelled card", HttpStatus.BAD_REQUEST);
        }
        card.setStatus(status);
        return cardRepository.save(card);
    }

    @Transactional
    public void setPin(UUID cardId, String pin, UUID clientId) {
        Card card = getCard(cardId, clientId);
        card.setPinHash(passwordEncoder.encode(pin));
        cardRepository.save(card);
    }

    public Page<Transaction> getCardTransactions(UUID cardId, UUID clientId, int page, int size) {
        Card card = getCard(cardId, clientId);
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return transactionRepository.findByCurrencyAccountIdAndClientId(
            card.getCurrencyAccountId(), clientId, pageRequest);
    }
}
