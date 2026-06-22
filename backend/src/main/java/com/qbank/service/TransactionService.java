package com.qbank.service;

import com.qbank.domain.Beneficiary;
import com.qbank.domain.CurrencyAccount;
import com.qbank.domain.Transaction;
import com.qbank.dto.transaction.*;
import com.qbank.exception.QBankException;
import com.qbank.repository.BeneficiaryRepository;
import com.qbank.repository.CurrencyAccountRepository;
import com.qbank.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CurrencyAccountRepository currencyAccountRepository;
    private final BeneficiaryRepository beneficiaryRepository;
    private final ExchangeRateService exchangeRateService;
    private final NotificationService notificationService;

    public Page<Transaction> getTransactions(UUID currencyAccountId, UUID clientId,
                                              int page, int size, String type) {
        currencyAccountRepository.findByIdAndClientId(currencyAccountId, clientId)
            .orElseThrow(() -> new QBankException("Currency account not found", HttpStatus.NOT_FOUND));

        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return transactionRepository.findByCurrencyAccountIdAndClientId(
            currencyAccountId, clientId, pageRequest);
    }

    public Transaction getTransaction(UUID transactionId, UUID clientId) {
        return transactionRepository.findByIdAndClientId(transactionId, clientId)
            .orElseThrow(() -> new QBankException("Transaction not found", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public Transaction transfer(TransferRequest request, UUID clientId) {
        CurrencyAccount fromAccount = currencyAccountRepository
            .findByIdAndClientId(request.getFromCurrencyAccountId(), clientId)
            .orElseThrow(() -> new QBankException("Source account not found", HttpStatus.NOT_FOUND));

        Beneficiary beneficiary = beneficiaryRepository
            .findByIdAndClientId(request.getToBeneficiaryId(), clientId)
            .orElseThrow(() -> new QBankException("Beneficiary not found", HttpStatus.NOT_FOUND));

        if (fromAccount.getBalance().compareTo(request.getAmount()) < 0) {
            throw new QBankException("Insufficient funds", HttpStatus.BAD_REQUEST);
        }

        fromAccount.setBalance(fromAccount.getBalance().subtract(request.getAmount()));
        currencyAccountRepository.save(fromAccount);

        Transaction transaction = Transaction.builder()
            .clientId(clientId)
            .currencyAccountId(request.getFromCurrencyAccountId())
            .debitCurrencyAccountId(request.getFromCurrencyAccountId())
            .type("transfer")
            .status("completed")
            .amount(request.getAmount())
            .currency(request.getCurrency())
            .description(request.getDescription())
            .reference(request.getReference())
            .beneficiaryId(request.getToBeneficiaryId())
            .category("transfer")
            .build();

        transaction = transactionRepository.save(transaction);

        notificationService.createNotification(
            clientId, "transaction", "Transfer Completed",
            String.format("Transfer of %s %.2f to %s completed",
                request.getCurrency(), request.getAmount(), beneficiary.getNickname())
        );

        return transaction;
    }

    @Transactional
    public Transaction internalTransfer(InternalTransferRequest request, UUID clientId) {
        CurrencyAccount from = currencyAccountRepository
            .findByIdAndClientId(request.getFromCurrencyAccountId(), clientId)
            .orElseThrow(() -> new QBankException("Source account not found", HttpStatus.NOT_FOUND));

        CurrencyAccount to = currencyAccountRepository
            .findByIdAndClientId(request.getToCurrencyAccountId(), clientId)
            .orElseThrow(() -> new QBankException("Destination account not found", HttpStatus.NOT_FOUND));

        if (from.getId().equals(to.getId())) {
            throw new QBankException("Cannot transfer to the same account", HttpStatus.BAD_REQUEST);
        }

        if (from.getBalance().compareTo(request.getAmount()) < 0) {
            throw new QBankException("Insufficient funds", HttpStatus.BAD_REQUEST);
        }

        from.setBalance(from.getBalance().subtract(request.getAmount()));
        to.setBalance(to.getBalance().add(request.getAmount()));

        currencyAccountRepository.save(from);
        currencyAccountRepository.save(to);

        Transaction transaction = Transaction.builder()
            .clientId(clientId)
            .currencyAccountId(request.getFromCurrencyAccountId())
            .debitCurrencyAccountId(request.getFromCurrencyAccountId())
            .creditCurrencyAccountId(request.getToCurrencyAccountId())
            .type("internal_transfer")
            .status("completed")
            .amount(request.getAmount())
            .currency(from.getCurrency())
            .description(request.getDescription())
            .category("internal")
            .build();

        return transactionRepository.save(transaction);
    }

    @Transactional
    public Transaction exchange(ExchangeRequest request, UUID clientId) {
        CurrencyAccount from = currencyAccountRepository
            .findByIdAndClientId(request.getFromCurrencyAccountId(), clientId)
            .orElseThrow(() -> new QBankException("Source account not found", HttpStatus.NOT_FOUND));

        CurrencyAccount to = currencyAccountRepository
            .findByIdAndClientId(request.getToCurrencyAccountId(), clientId)
            .orElseThrow(() -> new QBankException("Destination account not found", HttpStatus.NOT_FOUND));

        if (from.getBalance().compareTo(request.getAmount()) < 0) {
            throw new QBankException("Insufficient funds", HttpStatus.BAD_REQUEST);
        }

        Map<String, Object> rateData = exchangeRateService.convertCurrency(
            from.getCurrency(), to.getCurrency(), request.getAmount());

        BigDecimal converted = (BigDecimal) rateData.get("converted");
        BigDecimal rate = (BigDecimal) rateData.get("rate");

        from.setBalance(from.getBalance().subtract(request.getAmount()));
        to.setBalance(to.getBalance().add(converted));

        currencyAccountRepository.save(from);
        currencyAccountRepository.save(to);

        Transaction transaction = Transaction.builder()
            .clientId(clientId)
            .currencyAccountId(request.getFromCurrencyAccountId())
            .debitCurrencyAccountId(request.getFromCurrencyAccountId())
            .creditCurrencyAccountId(request.getToCurrencyAccountId())
            .type("exchange")
            .status("completed")
            .amount(request.getAmount())
            .currency(from.getCurrency())
            .fxRate(rate)
            .description("Currency exchange " + from.getCurrency() + " -> " + to.getCurrency())
            .category("exchange")
            .build();

        return transactionRepository.save(transaction);
    }

    @Transactional
    public Transaction topUp(TopUpRequest request, UUID clientId) {
        CurrencyAccount ca = currencyAccountRepository
            .findByIdAndClientId(request.getCurrencyAccountId(), clientId)
            .orElseThrow(() -> new QBankException("Currency account not found", HttpStatus.NOT_FOUND));

        ca.setBalance(ca.getBalance().add(request.getAmount()));
        currencyAccountRepository.save(ca);

        Transaction transaction = Transaction.builder()
            .clientId(clientId)
            .currencyAccountId(request.getCurrencyAccountId())
            .creditCurrencyAccountId(request.getCurrencyAccountId())
            .type("top_up")
            .status("completed")
            .amount(request.getAmount())
            .currency(ca.getCurrency())
            .description("Top-up via " + request.getPaymentMethod())
            .reference(request.getPaymentReference())
            .category("top_up")
            .build();

        return transactionRepository.save(transaction);
    }

    public Map<String, Object> getRecentTransactions(UUID clientId, int limit) {
        List<UUID> caIds = currencyAccountRepository.findByClientId(clientId).stream()
            .map(ca -> ca.getId())
            .toList();
        if (caIds.isEmpty()) return Map.of("transactions", List.of());
        PageRequest pr = PageRequest.of(0, Math.max(1, limit), Sort.by("createdAt").descending());
        List<Transaction> transactions = transactionRepository
            .findByCurrencyAccountIdInOrderByCreatedAtDesc(caIds, pr)
            .getContent();
        return Map.of("transactions", transactions);
    }

    public Map<String, Object> getSummary(UUID currencyAccountId, UUID clientId, String period) {
        currencyAccountRepository.findByIdAndClientId(currencyAccountId, clientId)
            .orElseThrow(() -> new QBankException("Currency account not found", HttpStatus.NOT_FOUND));

        int days = switch (period) {
            case "7d" -> 7;
            case "30d" -> 30;
            case "90d" -> 90;
            default -> 30;
        };

        Instant from = Instant.now().minus(days, ChronoUnit.DAYS);
        PageRequest all = PageRequest.of(0, Integer.MAX_VALUE);
        List<Transaction> txns = transactionRepository
            .findByCurrencyAccountIdAndClientId(currencyAccountId, clientId, all).getContent()
            .stream()
            .filter(t -> t.getCreatedAt() != null && t.getCreatedAt().isAfter(from))
            .toList();

        BigDecimal totalCredits = txns.stream()
            .filter(t -> currencyAccountId.equals(t.getCreditCurrencyAccountId()))
            .map(Transaction::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalDebits = txns.stream()
            .filter(t -> currencyAccountId.equals(t.getDebitCurrencyAccountId()))
            .map(Transaction::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Long> byType = txns.stream()
            .collect(Collectors.groupingBy(Transaction::getType, Collectors.counting()));

        return Map.of(
            "period", period,
            "totalTransactions", txns.size(),
            "totalCredits", totalCredits,
            "totalDebits", totalDebits,
            "byType", byType
        );
    }
}
