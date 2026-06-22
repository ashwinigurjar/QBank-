package com.qbank.dto.transaction;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class TransferRequest {
    @NotNull
    private UUID fromCurrencyAccountId;

    @NotNull
    private UUID toBeneficiaryId;

    @NotNull @DecimalMin("0.01")
    private BigDecimal amount;

    @NotBlank @Size(min = 3, max = 3)
    private String currency;

    @Size(max = 255)
    private String description;

    private String reference;
}
