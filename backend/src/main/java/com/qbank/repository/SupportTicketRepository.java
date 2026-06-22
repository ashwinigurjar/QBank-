package com.qbank.repository;

import com.qbank.domain.SupportTicket;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SupportTicketRepository extends JpaRepository<SupportTicket, UUID> {
    List<SupportTicket> findByClientIdOrderByCreatedAtDesc(UUID clientId);
    Optional<SupportTicket> findByIdAndClientId(UUID id, UUID clientId);
    Page<SupportTicket> findByStatus(String status, Pageable pageable);
    long countByStatus(String status);
}
