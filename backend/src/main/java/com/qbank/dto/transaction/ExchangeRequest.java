package com.qbank.dto.transaction;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class ExchangeRequest {
    @NotNull
    private UUID fromCurrencyAccountId;

    @NotNull
    private UUID toCurrencyAccountId;

    @NotNull @DecimalMin("0.01")
    private BigDecimal amount;
}
