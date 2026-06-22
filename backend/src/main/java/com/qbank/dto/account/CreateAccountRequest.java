package com.qbank.dto.account;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateAccountRequest {
    @NotBlank
    private String type; // individual, business

    private String currency = "USD";

    private String alias;

    private String countryOfResidence;
}
