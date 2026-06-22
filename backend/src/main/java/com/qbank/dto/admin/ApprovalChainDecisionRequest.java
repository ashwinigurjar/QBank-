package com.qbank.dto.admin;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class ApprovalChainDecisionRequest {

    @NotBlank(message = "Decision is required")
    @Pattern(regexp = "^(approved|rejected)$", message = "Decision must be approved or rejected")
    private String decision;

    private String note;
}
