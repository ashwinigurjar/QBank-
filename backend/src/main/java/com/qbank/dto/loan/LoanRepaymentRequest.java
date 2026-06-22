package com.qbank.dto.loan;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class LoanRepaymentRequest {
    @NotNull @DecimalMin("0.01")
    private BigDecimal amount;

    @NotNull
    private UUID fromCurrencyAccountId;
}
