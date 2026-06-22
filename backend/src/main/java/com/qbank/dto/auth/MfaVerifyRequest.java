package com.qbank.dto.auth;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class MfaVerifyRequest {

    @NotBlank(message = "Temp token is required")
    private String tempToken;

    @NotBlank(message = "TOTP code is required")
    private String totpCode;
}
