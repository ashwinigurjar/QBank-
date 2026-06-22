package com.qbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ExchangeRateRequest {

    @NotBlank
    @Size(min = 3, max = 3)
    @Pattern(regexp = "[A-Z]{3}", message = "Must be 3-letter ISO currency code")
    private String fromCurrency;

    @NotBlank
    @Size(min = 3, max = 3)
    @Pattern(regexp = "[A-Z]{3}", message = "Must be 3-letter ISO currency code")
    private String toCurrency;

    @NotNull
    @DecimalMin(value = "0.000001", message = "Rate must be positive")
    @Digits(integer = 18, fraction = 8)
    private BigDecimal rate;
}
