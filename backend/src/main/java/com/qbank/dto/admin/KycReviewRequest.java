package com.qbank.dto.admin;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class KycReviewRequest {
    @NotBlank
    private String decision; // approved, rejected

    private String notes;
}
