package com.qbank.dto.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class EscalationRequest {

    @NotBlank(message = "Target role is required")
    private String targetRole;

    @NotNull(message = "Target level is required")
    private Short targetLevel;

    @NotBlank(message = "Action requested is required")
    private String actionRequested;

    @NotBlank(message = "Target entity ID is required")
    private String targetEntityId;

    @NotBlank(message = "Reason is required")
    private String reason;
}
