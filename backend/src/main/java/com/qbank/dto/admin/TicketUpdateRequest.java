package com.qbank.dto.admin;

import lombok.Data;

@Data
public class TicketUpdateRequest {
    private String status;
    private String assignedTo;
}
