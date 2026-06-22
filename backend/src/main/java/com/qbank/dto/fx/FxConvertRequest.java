package com.qbank.dto.fx;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class FxConvertRequest {

    @NotNull(message = "Source currency account is required")
    private UUID fromCurrencyAccountId;

    @NotNull(message = "Target currency account is required")
    private UUID toCurrencyAccountId;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    private BigDecimal fromAmount;
}
