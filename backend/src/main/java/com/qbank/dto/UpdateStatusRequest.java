package com.qbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UpdateStatusRequest {

    @NotBlank
    private String status;
}
