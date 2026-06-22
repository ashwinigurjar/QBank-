package com.qbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CreateAccountRequest {

    @NotBlank
    @Size(min = 1, max = 100)
    private String accountName;

    @NotBlank
    @Pattern(
        regexp = "personal|business|savings|checking",
        message = "Invalid account type"
    )
    private String accountType;

    private String description;
}
