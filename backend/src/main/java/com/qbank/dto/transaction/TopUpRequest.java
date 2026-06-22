package com.qbank.dto.transaction;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class TopUpRequest {
    @NotNull
    private UUID currencyAccountId;

    @NotNull @DecimalMin("1.00")
    private BigDecimal amount;

    @NotBlank
    private String paymentMethod; // card, bank_transfer

    private String paymentReference;
}
