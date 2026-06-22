package com.qbank.dto.kyc;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Data
public class KycSubmitRequest {

    @NotNull(message = "Application data is required")
    private Map<String, Object> applicationData;

    private List<UUID> documentRefs;
}
