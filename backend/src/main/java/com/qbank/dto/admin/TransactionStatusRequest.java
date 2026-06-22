package com.qbank.dto.admin;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TransactionStatusRequest {
    @NotBlank
    private String status;

    private String notes;
}
