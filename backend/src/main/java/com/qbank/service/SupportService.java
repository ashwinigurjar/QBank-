package com.qbank.service;

import com.qbank.domain.SupportMessage;
import com.qbank.domain.SupportTicket;
import com.qbank.dto.support.SupportMessageRequest;
import com.qbank.dto.support.SupportTicketRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.SupportMessageRepository;
import com.qbank.repository.SupportTicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SupportService {

    private final SupportTicketRepository ticketRepository;
    private final SupportMessageRepository messageRepository;

    public List<SupportTicket> getTickets(UUID clientId) {
        return ticketRepository.findByClientIdOrderByCreatedAtDesc(clientId);
    }

    @Transactional
    public SupportTicket createTicket(SupportTicketRequest request, UUID clientId) {
        SupportTicket ticket = SupportTicket.builder()
            .clientId(clientId)
            .subject(request.getSubject())
            .category(request.getCategory())
            .priority(request.getPriority() != null ? request.getPriority() : "medium")
            .status("open")
            .build();
        ticket = ticketRepository.save(ticket);

        // Add initial message
        SupportMessage message = SupportMessage.builder()
            .ticketId(ticket.getId())
            .senderId(clientId)
            .senderRole("client")
            .content(request.getMessage())
            .build();
        messageRepository.save(message);

        return ticket;
    }

    public SupportTicket getTicket(UUID ticketId, UUID clientId) {
        return ticketRepository.findByIdAndClientId(ticketId, clientId)
            .orElseThrow(() -> new QBankException("Ticket not found", HttpStatus.NOT_FOUND));
    }

    public List<SupportMessage> getMessages(UUID ticketId, UUID clientId) {
        ticketRepository.findByIdAndClientId(ticketId, clientId)
            .orElseThrow(() -> new QBankException("Ticket not found", HttpStatus.NOT_FOUND));
        return messageRepository.findByTicketIdOrderByCreatedAtAsc(ticketId);
    }

    @Transactional
    public SupportMessage addMessage(UUID ticketId, SupportMessageRequest request, UUID clientId) {
        SupportTicket ticket = ticketRepository.findByIdAndClientId(ticketId, clientId)
            .orElseThrow(() -> new QBankException("Ticket not found", HttpStatus.NOT_FOUND));

        if ("closed".equals(ticket.getStatus())) {
            throw new QBankException("Cannot reply to a closed ticket", HttpStatus.BAD_REQUEST);
        }

        SupportMessage message = SupportMessage.builder()
            .ticketId(ticketId)
            .senderId(clientId)
            .senderRole("client")
            .content(request.getContent())
            .build();
        return messageRepository.save(message);
    }

    @Transactional
    public SupportTicket closeTicket(UUID ticketId, UUID clientId) {
        SupportTicket ticket = ticketRepository.findByIdAndClientId(ticketId, clientId)
            .orElseThrow(() -> new QBankException("Ticket not found", HttpStatus.NOT_FOUND));
        ticket.setStatus("closed");
        return ticketRepository.save(ticket);
    }
}
