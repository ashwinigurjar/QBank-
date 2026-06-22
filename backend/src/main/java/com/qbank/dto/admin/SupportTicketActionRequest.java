package com.qbank.dto.admin;

import lombok.Data;

import java.util.UUID;

@Data
public class SupportTicketActionRequest {
    private UUID assigneeId;
    private String note;
}
