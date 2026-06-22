package com.qbank.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateAccountRequest {

    @NotBlank
    @Size(max = 200)
    private String name;

    @NotBlank
    @Pattern(regexp = "^(personal|business)$", message = "Type must be 'personal' or 'business'")
    private String type;

    @Size(max = 3)
    private String currency;
}
