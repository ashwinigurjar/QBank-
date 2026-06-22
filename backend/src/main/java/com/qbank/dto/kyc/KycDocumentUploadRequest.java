package com.qbank.dto.kyc;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class KycDocumentUploadRequest {
    @NotBlank
    private String documentType; // passport, national_id, drivers_license, utility_bill, bank_statement

    private String documentNumber;
    private String expiryDate;
    private String issuingCountry;
}
