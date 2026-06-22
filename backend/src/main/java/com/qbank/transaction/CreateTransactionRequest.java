package com.qbank.transaction;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class CreateTransactionRequest {

    @NotNull
    @Pattern(regexp = "^(credit|debit|transfer|fee|refund)$",
             message = "Type must be credit, debit, transfer, fee, or refund")
    private String type;

    @NotNull
    @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
    @Digits(integer = 16, fraction = 4)
    private BigDecimal amount;

    @Size(max = 3)
    private String currency;

    private UUID counterpartyAccountId;

    @Size(max = 500)
    private String description;

    @Size(max = 100)
    private String reference;

    @Size(max = 100)
    private String category;
}
