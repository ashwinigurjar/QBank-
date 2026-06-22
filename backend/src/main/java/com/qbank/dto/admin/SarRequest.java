package com.qbank.dto.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.UUID;

@Data
public class SarRequest {

    @NotNull(message = "Account ID is required")
    private UUID accountId;

    @NotBlank(message = "Activity type is required")
    private String activityType;

    @NotBlank(message = "Narrative is required")
    private String narrative;
}
