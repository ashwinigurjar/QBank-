package com.qbank.dto.insight;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class BudgetRequest {
    @NotBlank
    private String category;

    @NotNull @DecimalMin("0.01")
    private BigDecimal limitAmount;

    @NotBlank @Size(min = 3, max = 3)
    private String currency;

    @NotNull @Min(1) @Max(12)
    private Integer periodMonth;

    @NotNull @Min(2020)
    private Integer periodYear;
}
