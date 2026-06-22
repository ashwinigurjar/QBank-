package com.qbank.dto.admin;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ClientStatusRequest {
    @NotBlank
    private String status; // active, suspended, closed

    private String reason;
}
