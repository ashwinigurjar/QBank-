package com.qbank.service;

import com.qbank.domain.CurrencyAccount;
import com.qbank.dto.CreateCurrencyAccountRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.CurrencyAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CurrencyAccountService {

    private final CurrencyAccountRepository currencyAccountRepository;

    public List<CurrencyAccount> listCurrencyAccounts(UUID accountId, UUID clientId) {
        return currencyAccountRepository.findByAccountIdAndClientId(accountId, clientId);
    }

    @Transactional
    public CurrencyAccount createCurrencyAccount(UUID accountId, UUID clientId,
                                                  CreateCurrencyAccountRequest request) {
        currencyAccountRepository.findByAccountIdAndCurrencyAndClientId(accountId, request.getCurrency(), clientId)
            .ifPresent(ca -> {
                throw new QBankException(
                    "Currency account for " + request.getCurrency() + " already exists",
                    HttpStatus.CONFLICT);
            });
        CurrencyAccount ca = CurrencyAccount.builder()
            .accountId(accountId)
            .clientId(clientId)
            .currency(request.getCurrency())
            .alias(request.getNickname())
            .build();
        return currencyAccountRepository.save(ca);
    }

    public CurrencyAccount getCurrencyAccount(UUID currencyAccountId, UUID accountId, UUID clientId) {
        return currencyAccountRepository.findByIdAndClientId(currencyAccountId, clientId)
            .orElseThrow(() -> new QBankException("Currency account not found", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public CurrencyAccount updateStatus(UUID currencyAccountId, UUID accountId,
                                         UUID clientId, String status) {
        CurrencyAccount ca = currencyAccountRepository.findByIdAndClientId(currencyAccountId, clientId)
            .orElseThrow(() -> new QBankException("Currency account not found", HttpStatus.NOT_FOUND));
        ca.setStatus(status);
        return currencyAccountRepository.save(ca);
    }
}
