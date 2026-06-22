package com.qbank.service;

import com.qbank.domain.Statement;
import com.qbank.domain.StatementRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.CurrencyAccountRepository;
import com.qbank.repository.StatementRepository;
import com.qbank.repository.StatementRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StatementService {

    private final StatementRepository statementRepository;
    private final StatementRequestRepository statementRequestRepository;
    private final CurrencyAccountRepository currencyAccountRepository;
    private final MinioService minioService;

    public List<Statement> getStatements(UUID currencyAccountId, UUID accountId, UUID clientId) {
        if (currencyAccountId != null) {
            currencyAccountRepository.findByIdAndClientId(currencyAccountId, clientId)
                .filter(ca -> ca.getAccountId().equals(accountId))
                .orElseThrow(() -> new QBankException("Currency account not found", HttpStatus.NOT_FOUND));
            return statementRepository.findByCurrencyAccountIdAndClientId(currencyAccountId, clientId);
        }
        return List.of();
    }

    public InputStream downloadStatement(UUID statementId, UUID accountId, UUID clientId) {
        Statement statement = statementRepository.findByIdAndClientId(statementId, clientId)
            .orElseThrow(() -> new QBankException("Statement not found", HttpStatus.NOT_FOUND));

        if (statement.getPdfRef() == null) {
            throw new QBankException("Statement PDF not yet generated", HttpStatus.NOT_FOUND);
        }

        return minioService.downloadObject(statement.getPdfRef());
    }

    @Transactional
    public Map<String, Object> requestCustomStatement(UUID currencyAccountId, LocalDate periodStart,
                                                        LocalDate periodEnd, UUID accountId, UUID clientId) {
        currencyAccountRepository.findByIdAndClientId(currencyAccountId, clientId)
            .filter(ca -> ca.getAccountId().equals(accountId))
            .orElseThrow(() -> new QBankException("Currency account not found", HttpStatus.NOT_FOUND));

        StatementRequest request = StatementRequest.builder()
            .clientId(clientId)
            .currencyAccountId(currencyAccountId)
            .periodStart(periodStart)
            .periodEnd(periodEnd)
            .build();
        request = statementRequestRepository.save(request);

        return Map.of("requestId", request.getId(), "status", "queued");
    }

    public List<StatementRequest> getRequests(UUID accountId, UUID clientId) {
        // Get all currency accounts for this account, then fetch requests
        List<UUID> caIds = currencyAccountRepository.findByAccountIdAndClientId(accountId, clientId)
            .stream().map(ca -> ca.getId()).toList();

        return statementRequestRepository.findByClientIdAndStatus(clientId, "queued")
            .stream().filter(r -> caIds.contains(r.getCurrencyAccountId())).toList();
    }
}
