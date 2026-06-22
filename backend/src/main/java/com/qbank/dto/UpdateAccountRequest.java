package com.qbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UpdateAccountRequest {

    @Size(min = 1, max = 100)
    private String accountName;

    private String description;
}
