package com.qbank.dto.payment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

import java.util.Map;

@Data
public class SavedPayeeRequest {

    @NotBlank(message = "Display name is required")
    private String displayName;

    @NotBlank(message = "Currency is required")
    @Pattern(regexp = "^(GBP|EUR|USD)$", message = "Currency must be GBP, EUR, or USD")
    private String currency;

    private Map<String, Object> bankIdentifiers;
}
