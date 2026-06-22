package com.qbank.kyc;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ReviewKycRequest {

    @NotBlank
    @Pattern(regexp = "^(approved|rejected)$", message = "Decision must be approved or rejected")
    private String decision;

    @Size(max = 500)
    private String rejectionReason;
}
