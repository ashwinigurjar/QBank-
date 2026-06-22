package com.qbank.service;

import com.qbank.domain.Account;
import com.qbank.domain.Beneficiary;
import com.qbank.domain.CurrencyAccount;
import com.qbank.dto.account.AddBeneficiaryRequest;
import com.qbank.dto.account.CreateAccountRequest;
import com.qbank.dto.account.CreateCurrencyAccountRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountRepository;
import com.qbank.repository.BeneficiaryRepository;
import com.qbank.repository.CurrencyAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AccountService {

    private static final UUID DEMO_BANK_ID =
            UUID.fromString("11111111-1111-1111-1111-111111111111");

    private final AccountRepository accountRepository;
    private final CurrencyAccountRepository currencyAccountRepository;
    private final BeneficiaryRepository beneficiaryRepository;

    public List<Account> getAccounts(UUID identityId) {
        return accountRepository.findByIdentityId(identityId);
    }

    @Transactional
    public Account createAccount(CreateAccountRequest request, UUID identityId) {
        String accountNumber = generateAccountNumber();
        String customerId = "CUS" + System.currentTimeMillis();

        Account account = Account.builder()
            .clientId(DEMO_BANK_ID)
            .identityId(identityId)
            .accountType(request.getType())
            .accountNumber(accountNumber)
            .customerId(customerId)
            .countryOfResidence(request.getCountryOfResidence() != null
                    ? request.getCountryOfResidence() : "US")
            .nativeCurrency(request.getCurrency() != null
                    ? request.getCurrency() : "USD")
            .alias(request.getAlias())
            .status("active")
            .build();

        account = accountRepository.save(account);

        String currency = request.getCurrency() != null ? request.getCurrency() : "USD";
        CurrencyAccount currencyAccount = CurrencyAccount.builder()
            .accountId(account.getId())
            .clientId(DEMO_BANK_ID)
            .currency(currency)
            .balance(BigDecimal.ZERO)
            .status("active")
            .build();
        currencyAccountRepository.save(currencyAccount);

        return account;
    }

    public Account getAccount(UUID accountId, UUID identityId) {
        return accountRepository.findByIdAndIdentityId(accountId, identityId)
            .orElseThrow(() -> new QBankException("Account not found", HttpStatus.NOT_FOUND));
    }

    public List<CurrencyAccount> getCurrencyAccounts(UUID accountId, UUID identityId) {
        getAccount(accountId, identityId);
        return currencyAccountRepository.findByAccountIdAndClientId(accountId, DEMO_BANK_ID);
    }

    @Transactional
    public CurrencyAccount createCurrencyAccount(UUID accountId,
                                                  CreateCurrencyAccountRequest request,
                                                  UUID identityId) {
        getAccount(accountId, identityId);

        boolean exists = currencyAccountRepository
            .findByAccountIdAndCurrencyAndClientId(accountId, request.getCurrency(), DEMO_BANK_ID)
            .isPresent();

        if (exists) {
            throw new QBankException(
                "Currency account for " + request.getCurrency() + " already exists",
                HttpStatus.CONFLICT);
        }

        CurrencyAccount ca = CurrencyAccount.builder()
            .accountId(accountId)
            .clientId(DEMO_BANK_ID)
            .currency(request.getCurrency().toUpperCase())
            .balance(BigDecimal.ZERO)
            .status("active")
            .alias(request.getAlias())
            .build();

        return currencyAccountRepository.save(ca);
    }

    public List<Beneficiary> getBeneficiaries(UUID accountId, UUID identityId) {
        getAccount(accountId, identityId);
        return beneficiaryRepository.findByAccountIdAndClientId(accountId, DEMO_BANK_ID);
    }

    @Transactional
    public Beneficiary addBeneficiary(UUID accountId, AddBeneficiaryRequest request, UUID identityId) {
        getAccount(accountId, identityId);

        Beneficiary beneficiary = Beneficiary.builder()
            .accountId(accountId)
            .clientId(DEMO_BANK_ID)
            .nickname(request.getNickname())
            .accountNumber(request.getAccountNumber())
            .bankName(request.getBankName())
            .bankCode(request.getBankCode())
            .routingNumber(request.getRoutingNumber())
            .swiftCode(request.getSwiftCode())
            .iban(request.getIban())
            .currency(request.getCurrency())
            .country(request.getCountry())
            .build();

        return beneficiaryRepository.save(beneficiary);
    }

    @Transactional
    public void deleteBeneficiary(UUID accountId, UUID beneficiaryId, UUID identityId) {
        getAccount(accountId, identityId);
        Beneficiary beneficiary = beneficiaryRepository.findByIdAndClientId(beneficiaryId, DEMO_BANK_ID)
            .filter(b -> b.getAccountId().equals(accountId))
            .orElseThrow(() -> new QBankException("Beneficiary not found", HttpStatus.NOT_FOUND));
        beneficiaryRepository.delete(beneficiary);
    }

    public Map<String, Object> getBalanceSummary(UUID accountId, UUID identityId) {
        getAccount(accountId, identityId);
        List<CurrencyAccount> currencyAccounts =
            currencyAccountRepository.findByAccountIdAndClientId(accountId, DEMO_BANK_ID);

        Map<String, BigDecimal> balances = new java.util.HashMap<>();
        for (CurrencyAccount ca : currencyAccounts) {
            balances.put(ca.getCurrency(), ca.getBalance());
        }

        return Map.of(
            "accountId", accountId,
            "balances", balances,
            "currencyAccountCount", currencyAccounts.size()
        );
    }

    private String generateAccountNumber() {
        return "QB" + System.currentTimeMillis() + (int)(Math.random() * 1000);
    }
}
