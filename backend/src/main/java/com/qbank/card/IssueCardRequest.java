package com.qbank.card;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class IssueCardRequest {

    @NotBlank
    @Pattern(regexp = "^(virtual|physical)$", message = "Type must be virtual or physical")
    private String type;

    @Pattern(regexp = "^(visa|mastercard)$", message = "Network must be visa or mastercard")
    private String network;

    @NotBlank
    @Size(max = 100)
    private String cardholderName;

    @DecimalMin(value = "0.01")
    @Digits(integer = 16, fraction = 4)
    private BigDecimal dailyLimit;

    @DecimalMin(value = "0.01")
    @Digits(integer = 16, fraction = 4)
    private BigDecimal monthlyLimit;
}
