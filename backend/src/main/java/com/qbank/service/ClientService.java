package com.qbank.service;

import com.qbank.domain.Account;
import com.qbank.domain.Client;
import com.qbank.dto.CreateAccountRequest;
import com.qbank.dto.UpdateAccountRequest;
import com.qbank.dto.UpdateClientRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.AccountRepository;
import com.qbank.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ClientService {

    private final ClientRepository clientRepository;
    private final AccountRepository accountRepository;

    public Client getClientByUserId(UUID userId) {
        return clientRepository.findById(userId)
            .orElseThrow(() -> new QBankException("Client not found", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public Client updateClient(UUID clientId, UpdateClientRequest request) {
        Client client = clientRepository.findById(clientId)
            .orElseThrow(() -> new QBankException("Client not found", HttpStatus.NOT_FOUND));
        if (request.getFirstName() != null) client.setFirstName(request.getFirstName());
        if (request.getLastName() != null) client.setLastName(request.getLastName());
        if (request.getPhoneNumber() != null) client.setPhone(request.getPhoneNumber());
        if (request.getAddress() != null) client.setAddress(request.getAddress());
        if (request.getCity() != null) client.setCity(request.getCity());
        if (request.getCountry() != null) client.setCountry(request.getCountry());
        if (request.getPostalCode() != null) client.setPostalCode(request.getPostalCode());
        if (request.getMaritalStatus() != null) client.setMaritalStatus(request.getMaritalStatus());
        if (request.getEmploymentType() != null) client.setEmploymentType(request.getEmploymentType());
        if (request.getOccupation() != null) client.setOccupation(request.getOccupation());
        return clientRepository.save(client);
    }

    public List<Account> listAccounts(UUID clientId) {
        return accountRepository.findByClientId(clientId);
    }

    @Transactional
    public Account createAccount(UUID clientId, CreateAccountRequest request) {
        Account account = Account.builder()
            .clientId(clientId)
            .accountType(request.getAccountType())
            .alias(request.getAccountName())
            .build();
        return accountRepository.save(account);
    }

    public Account getAccount(UUID accountId, UUID clientId) {
        return accountRepository.findByIdAndClientId(accountId, clientId)
            .orElseThrow(() -> new QBankException("Account not found", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public Account updateAccount(UUID accountId, UUID clientId, UpdateAccountRequest request) {
        Account account = accountRepository.findByIdAndClientId(accountId, clientId)
            .orElseThrow(() -> new QBankException("Account not found", HttpStatus.NOT_FOUND));
        if (request.getAccountName() != null) account.setAlias(request.getAccountName());
        return accountRepository.save(account);
    }
}
