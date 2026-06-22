package com.qbank.dto.support;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class SupportTicketRequest {
    @NotBlank @Size(max = 255)
    private String subject;

    @NotBlank
    private String category; // account, card, transfer, loan, general

    private String priority; // low, medium, high, urgent

    @NotBlank @Size(max = 5000)
    private String message;
}
