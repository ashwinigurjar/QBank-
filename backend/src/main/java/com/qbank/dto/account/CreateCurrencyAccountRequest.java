package com.qbank.dto.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateCurrencyAccountRequest {
    @NotBlank
    @Size(min = 3, max = 3)
    private String currency;

    private String alias;
}
