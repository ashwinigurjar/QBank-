package com.qbank.dto.payment;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class PaymentConfirmRequest {

    @NotNull(message = "Intent ID is required")
    private UUID intentId;

    private String totpCode;
}
