package com.qbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class KycReviewRequest {

    @NotBlank
    @Pattern(regexp = "approved|rejected", message = "Status must be 'approved' or 'rejected'")
    private String status;

    private String reviewNote;
}
