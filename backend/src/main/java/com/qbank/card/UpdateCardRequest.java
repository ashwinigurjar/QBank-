package com.qbank.card;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class UpdateCardRequest {

    @Pattern(regexp = "^(active|frozen|cancelled)$", message = "Status must be active, frozen, or cancelled")
    private String status;

    @DecimalMin(value = "0.01")
    @Digits(integer = 16, fraction = 4)
    private BigDecimal dailyLimit;

    @DecimalMin(value = "0.01")
    @Digits(integer = 16, fraction = 4)
    private BigDecimal monthlyLimit;
}
