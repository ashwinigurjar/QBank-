package com.qbank.dto.payment;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PaymentLinkRequest {

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    private BigDecimal amount;

    @NotBlank(message = "Currency is required")
    @Pattern(regexp = "^(GBP|EUR|USD)$", message = "Currency must be GBP, EUR, or USD")
    private String currency;

    private String description;

    @NotNull(message = "Expiry days is required")
    @Min(value = 1, message = "Must expire in at least 1 day")
    @Max(value = 30, message = "Cannot expire in more than 30 days")
    private Integer expiresInDays;
}
