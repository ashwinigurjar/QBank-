package com.qbank.dto.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record AccountRequestDto(
    @NotBlank @Pattern(regexp = "EUR|USD") String requestedCurrency,
    @NotBlank String reason
) {}
