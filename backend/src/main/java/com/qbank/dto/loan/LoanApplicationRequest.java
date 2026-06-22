package com.qbank.dto.loan;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class LoanApplicationRequest {
    @NotBlank
    private String loanType; // personal, mortgage, auto, business

    @NotNull @DecimalMin("100.00")
    private BigDecimal amount;

    @NotBlank
    private String currency;

    @NotNull @Min(1) @Max(360)
    private Integer termMonths;

    @Size(max = 1000)
    private String purpose;

    private UUID disbursementAccountId;
}
