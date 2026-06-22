package com.qbank.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class OtpVerifyRequest {

    @NotNull(message = "Identity ID is required")
    private UUID identityId;

    @NotBlank(message = "OTP is required")
    private String otp;
}
