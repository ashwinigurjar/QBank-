package com.qbank.dto.payment;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
public class StandingOrderRequest {

    @NotNull(message = "Currency account ID is required")
    private UUID currencyAccountId;

    @NotNull(message = "Saved payee ID is required")
    private UUID savedPayeeId;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    private BigDecimal amount;

    @NotBlank(message = "Frequency is required")
    @Pattern(regexp = "^(weekly|monthly)$", message = "Frequency must be weekly or monthly")
    private String frequency;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;
}
