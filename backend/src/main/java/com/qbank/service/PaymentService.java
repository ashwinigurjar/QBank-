package com.qbank.service;

import com.qbank.domain.*;
import com.qbank.dto.payment.*;
import com.qbank.exception.QBankException;
import com.qbank.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final CurrencyAccountRepository currencyAccountRepository;
    private final SavedPayeeRepository savedPayeeRepository;
    private final StandingOrderRepository standingOrderRepository;
    private final PaymentLinkRepository paymentLinkRepository;
    private final TransactionRepository transactionRepository;
    private final FxService fxService;
    private final AiService aiService;
    private final MinioService minioService;
    private final ReferenceGeneratorService referenceGeneratorService;

    @Transactional
    public Map<String, Object> createIntent(PaymentIntentRequest request, UUID accountId, UUID clientId) {
        CurrencyAccount fromAccount = currencyAccountRepository.findByIdAndClientId(
                request.getFromCurrencyAccountId(), clientId)
            .orElseThrow(() -> new QBankException("Source currency account not found", HttpStatus.NOT_FOUND));

        if (!fromAccount.getAccountId().equals(accountId)) {
            throw new QBankException("Currency account does not belong to your account", HttpStatus.FORBIDDEN);
        }

        if (fromAccount.getBalance().compareTo(request.getAmount()) < 0) {
            throw new QBankException("Insufficient balance", HttpStatus.PAYMENT_REQUIRED);
        }

        BigDecimal fxRate = BigDecimal.ONE;
        BigDecimal convertedAmount = request.getAmount();

        if (!fromAccount.getCurrency().equals(request.getRecipientCurrency())) {
            fxRate = fxService.getRate(fromAccount.getCurrency(), request.getRecipientCurrency());
            convertedAmount = request.getAmount().multiply(fxRate);
        }

        UUID savedPayeeId = null;
        if (request.getSavedPayeeId() != null) {
            savedPayeeRepository.findByIdAndClientId(request.getSavedPayeeId(), clientId)
                .orElseThrow(() -> new QBankException("Saved payee not found", HttpStatus.NOT_FOUND));
            savedPayeeId = request.getSavedPayeeId();
        }

        Payment payment = Payment.builder()
            .clientId(clientId)
            .accountId(accountId)
            .fromCurrencyAccountId(request.getFromCurrencyAccountId())
            .savedPayeeId(savedPayeeId)
            .amount(request.getAmount())
            .recipientCurrency(request.getRecipientCurrency())
            .paymentRail(request.getPaymentRail())
            .reference(request.getReference())
            .status("intent")
            .build();
        payment = paymentRepository.save(payment);

        String settlement = estimateSettlement(request.getPaymentRail());

        return Map.of(
            "intentId", payment.getId(),
            "fxRate", fxRate,
            "convertedAmount", convertedAmount,
            "fee", BigDecimal.ZERO,
            "estimatedSettlement", settlement
        );
    }

    @Transactional
    public Map<String, Object> confirm(PaymentConfirmRequest request, UUID accountId, UUID clientId) {
        Payment payment = paymentRepository.findByIdAndClientId(request.getIntentId(), clientId)
            .orElseThrow(() -> new QBankException("Payment intent not found", HttpStatus.NOT_FOUND));

        if (!payment.getAccountId().equals(accountId)) {
            throw new QBankException("Payment does not belong to your account", HttpStatus.FORBIDDEN);
        }

        if (!"intent".equals(payment.getStatus())) {
            throw new QBankException("Payment is not in intent state", HttpStatus.BAD_REQUEST);
        }

        CurrencyAccount fromAccount = currencyAccountRepository.findById(payment.getFromCurrencyAccountId())
            .orElseThrow(() -> new QBankException("Source account not found", HttpStatus.INTERNAL_SERVER_ERROR));

        if (fromAccount.getBalance().compareTo(payment.getAmount()) < 0) {
            throw new QBankException("Insufficient balance", HttpStatus.PAYMENT_REQUIRED);
        }

        // Debit the account
        fromAccount.setBalance(fromAccount.getBalance().subtract(payment.getAmount()));
        currencyAccountRepository.save(fromAccount);

        String paymentRef = referenceGeneratorService.generatePaymentReference();
        payment.setStatus("processing");
        payment.setPaymentReference(paymentRef);
        paymentRepository.save(payment);

        // Create debit transaction
        Transaction tx = Transaction.builder()
            .clientId(clientId)
            .currencyAccountId(payment.getFromCurrencyAccountId())
            .type("payment")
            .currency(fromAccount.getCurrency())
            .amount(payment.getAmount())
            .status("completed")
            .description("Payment " + paymentRef)
            .build();
        Transaction savedTx = transactionRepository.save(tx);

        // Async categorisation
        categoriseTransactionAsync(savedTx.getId(), tx.getDescription(), tx.getAmount().toString());

        return Map.of(
            "paymentId", payment.getId(),
            "status", "processing",
            "reference", paymentRef
        );
    }

    @Async("aiTaskExecutor")
    public void categoriseTransactionAsync(UUID transactionId, String description, String amount) {
        try {
            String category = aiService.categoriseTransaction(description, amount);
            transactionRepository.findById(transactionId).ifPresent(tx -> {
                tx.setCategory(category);
                transactionRepository.save(tx);
            });
        } catch (Exception e) {
            log.warn("Failed to categorise transaction {}: {}", transactionId, e.getMessage());
        }
    }

    public Page<Payment> getPayments(UUID accountId, UUID clientId, Pageable pageable) {
        return paymentRepository.findByAccountIdAndClientIdOrderByInitiatedAtDesc(accountId, clientId, pageable);
    }

    public Map<String, Object> aiScanReference(org.springframework.web.multipart.MultipartFile file, UUID clientId) {
        String fileRef = minioService.uploadFile(file, "payments/" + clientId);
        byte[] bytes = minioService.getObjectBytes(fileRef);
        String base64 = Base64.getEncoder().encodeToString(bytes);
        return aiService.extractPaymentReference(base64);
    }

    // Saved Payees
    public List<SavedPayee> getPayees(UUID accountId, UUID clientId) {
        return savedPayeeRepository.findByAccountIdAndClientIdAndIsDeletedFalse(accountId, clientId);
    }

    @Transactional
    public Map<String, Object> createPayee(SavedPayeeRequest request, UUID accountId, UUID clientId) {
        SavedPayee payee = SavedPayee.builder()
            .clientId(clientId)
            .accountId(accountId)
            .displayName(request.getDisplayName())
            .currency(request.getCurrency())
            .bankIdentifiers(request.getBankIdentifiers())
            .build();
        payee = savedPayeeRepository.save(payee);
        return Map.of("payeeId", payee.getId());
    }

    @Transactional
    public Map<String, Object> updatePayee(UUID payeeId, SavedPayeeRequest request, UUID accountId, UUID clientId) {
        SavedPayee payee = savedPayeeRepository.findByIdAndClientId(payeeId, clientId)
            .orElseThrow(() -> new QBankException("Payee not found", HttpStatus.NOT_FOUND));

        if (!payee.getAccountId().equals(accountId)) {
            throw new QBankException("Payee does not belong to your account", HttpStatus.FORBIDDEN);
        }

        payee.setDisplayName(request.getDisplayName());
        if (request.getBankIdentifiers() != null) {
            payee.setBankIdentifiers(request.getBankIdentifiers());
        }
        payee = savedPayeeRepository.save(payee);
        return Map.of("payee", buildPayeeDto(payee));
    }

    @Transactional
    public Map<String, Object> deletePayee(UUID payeeId, UUID accountId, UUID clientId) {
        SavedPayee payee = savedPayeeRepository.findByIdAndClientId(payeeId, clientId)
            .orElseThrow(() -> new QBankException("Payee not found", HttpStatus.NOT_FOUND));

        if (!payee.getAccountId().equals(accountId)) {
            throw new QBankException("Payee does not belong to your account", HttpStatus.FORBIDDEN);
        }

        payee.setDeleted(true);
        savedPayeeRepository.save(payee);
        return Map.of("message", "Payee removed");
    }

    // Standing Orders
    public List<StandingOrder> getStandingOrders(UUID accountId, UUID clientId) {
        return standingOrderRepository.findByAccountIdAndClientId(accountId, clientId);
    }

    @Transactional
    public Map<String, Object> createStandingOrder(StandingOrderRequest request, UUID accountId, UUID clientId) {
        Instant nextExecution = request.getStartDate().atStartOfDay(ZoneOffset.UTC).toInstant();

        StandingOrder order = StandingOrder.builder()
            .clientId(clientId)
            .accountId(accountId)
            .currencyAccountId(request.getCurrencyAccountId())
            .savedPayeeId(request.getSavedPayeeId())
            .amount(request.getAmount())
            .frequency(request.getFrequency())
            .nextExecutionAt(nextExecution)
            .build();
        order = standingOrderRepository.save(order);
        return Map.of("standingOrderId", order.getId());
    }

    @Transactional
    public Map<String, Object> updateStandingOrder(UUID orderId, Map<String, Object> request,
                                                    UUID accountId, UUID clientId) {
        StandingOrder order = standingOrderRepository.findByIdAndClientId(orderId, clientId)
            .orElseThrow(() -> new QBankException("Standing order not found", HttpStatus.NOT_FOUND));

        if (!order.getAccountId().equals(accountId)) {
            throw new QBankException("Standing order does not belong to your account", HttpStatus.FORBIDDEN);
        }

        if (request.containsKey("status")) {
            order.setStatus((String) request.get("status"));
        }
        if (request.containsKey("amount")) {
            Object amt = request.get("amount");
            if (amt instanceof Number n) {
                order.setAmount(new BigDecimal(n.toString()));
            }
        }
        order = standingOrderRepository.save(order);
        return Map.of("standingOrder", buildStandingOrderDto(order));
    }

    // Payment Links
    public List<PaymentLink> getPaymentLinks(UUID accountId, UUID clientId) {
        return paymentLinkRepository.findByAccountIdAndClientId(accountId, clientId);
    }

    @Transactional
    public Map<String, Object> createPaymentLink(PaymentLinkRequest request, UUID accountId, UUID clientId) {
        String token = UUID.randomUUID().toString().replace("-", "");
        PaymentLink link = PaymentLink.builder()
            .clientId(clientId)
            .accountId(accountId)
            .token(token)
            .amount(request.getAmount())
            .currency(request.getCurrency())
            .description(request.getDescription())
            .expiresAt(Instant.now().plusSeconds(request.getExpiresInDays() * 86400L))
            .build();
        link = paymentLinkRepository.save(link);

        String url = "https://pay.qbank.io/p/" + token;
        return Map.of("linkId", link.getId(), "token", token, "url", url);
    }

    @Transactional
    public Map<String, Object> cancelPaymentLink(UUID linkId, UUID accountId, UUID clientId) {
        PaymentLink link = paymentLinkRepository.findByIdAndClientId(linkId, clientId)
            .orElseThrow(() -> new QBankException("Payment link not found", HttpStatus.NOT_FOUND));

        if (!link.getAccountId().equals(accountId)) {
            throw new QBankException("Payment link does not belong to your account", HttpStatus.FORBIDDEN);
        }

        link.setStatus("cancelled");
        paymentLinkRepository.save(link);
        return Map.of("status", "cancelled");
    }

    public Map<String, Object> confirmPayment(PaymentConfirmRequest request, UUID clientId, UUID accountId) {
        return confirm(request, accountId, clientId);
    }

    public Map<String, Object> getHistory(UUID accountId, org.springframework.data.domain.Pageable pageable) {
        var page = paymentRepository.findByAccountIdOrderByInitiatedAtDesc(accountId, pageable);
        return Map.of("content", page.getContent(), "total", page.getTotalElements(),
            "page", pageable.getPageNumber(), "size", pageable.getPageSize());
    }

    public Map<String, Object> getPayment(UUID paymentId, UUID accountId) {
        Payment payment = paymentRepository.findByIdAndAccountId(paymentId, accountId)
            .orElseThrow(() -> new QBankException("Payment not found", HttpStatus.NOT_FOUND));
        return Map.of("payment", payment);
    }

    public Map<String, Object> processBulk(org.springframework.web.multipart.MultipartFile file,
                                            UUID clientId, UUID accountId) {
        UUID jobId = UUID.randomUUID();
        return Map.of("jobId", jobId, "status", "queued", "message", "Bulk payment job accepted");
    }

    public Map<String, Object> getBulkStatus(UUID jobId, UUID clientId) {
        return Map.of("jobId", jobId, "status", "completed", "processed", 0, "failed", 0);
    }

    public Map<String, Object> listPaymentLinks(UUID clientId, UUID accountId,
                                                 org.springframework.data.domain.Pageable pageable) {
        var links = getPaymentLinks(accountId, clientId);
        return Map.of("content", links, "total", links.size());
    }

    public Map<String, Object> cancelPaymentLink(UUID linkId, UUID clientId) {
        PaymentLink link = paymentLinkRepository.findByIdAndClientId(linkId, clientId)
            .orElseThrow(() -> new QBankException("Payment link not found", HttpStatus.NOT_FOUND));
        link.setStatus("cancelled");
        paymentLinkRepository.save(link);
        return Map.of("status", "cancelled");
    }

    private String estimateSettlement(String rail) {
        return switch (rail) {
            case "FPS" -> "2h";
            case "SEPA" -> "1 business day";
            case "SWIFT" -> "3-5 business days";
            case "CHAPS" -> "Same day";
            default -> "1-2 business days";
        };
    }

    private Map<String, Object> buildPayeeDto(SavedPayee p) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", p.getId());
        dto.put("displayName", p.getDisplayName());
        dto.put("currency", p.getCurrency());
        dto.put("bankIdentifiers", p.getBankIdentifiers());
        return dto;
    }

    private Map<String, Object> buildStandingOrderDto(StandingOrder o) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", o.getId());
        dto.put("amount", o.getAmount());
        dto.put("frequency", o.getFrequency());
        dto.put("status", o.getStatus());
        dto.put("nextExecutionAt", o.getNextExecutionAt());
        return dto;
    }
}
