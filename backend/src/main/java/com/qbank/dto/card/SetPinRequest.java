package com.qbank.dto.card;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class SetPinRequest {
    @NotBlank
    @Pattern(regexp = "^\\d{4}$", message = "Card PIN must be exactly 4 digits")
    private String pin;
}
