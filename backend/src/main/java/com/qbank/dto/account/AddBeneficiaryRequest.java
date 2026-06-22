package com.qbank.dto.account;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AddBeneficiaryRequest {
    @NotBlank
    private String nickname;

    @NotBlank
    private String accountNumber;

    @NotBlank
    private String bankName;

    private String bankCode;
    private String routingNumber;
    private String swiftCode;
    private String iban;

    @NotBlank
    private String currency;

    private String country;
}
