package com.qbank.repository;

import com.qbank.domain.ClientBank;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ClientBankRepository extends JpaRepository<ClientBank, UUID> {
}
