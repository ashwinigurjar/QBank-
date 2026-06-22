package com.qbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CreateCurrencyAccountRequest {

    @NotBlank
    @Size(min = 3, max = 3)
    @Pattern(regexp = "[A-Z]{3}", message = "Currency must be a 3-letter ISO code")
    private String currency;

    private String nickname;
}
