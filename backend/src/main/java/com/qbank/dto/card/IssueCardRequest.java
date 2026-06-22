package com.qbank.dto.card;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class IssueCardRequest {
    @NotNull
    private UUID currencyAccountId;

    @NotBlank
    private String cardType; // virtual, physical

    @NotBlank
    private String cardNetwork; // visa, mastercard

    private String alias;
}
