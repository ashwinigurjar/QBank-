package com.qbank.kyc;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class SubmitKycRequest {

    @NotBlank @Size(max = 100)
    private String firstName;

    @NotBlank @Size(max = 100)
    private String lastName;

    @NotNull
    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    @NotBlank @Size(max = 100)
    private String nationality;

    @NotBlank @Size(max = 300)
    private String addressLine1;

    @Size(max = 300)
    private String addressLine2;

    @NotBlank @Size(max = 100)
    private String city;

    @Size(max = 100)
    private String state;

    @NotBlank @Size(max = 20)
    private String postalCode;

    @NotBlank @Size(max = 2)
    private String country;

    @NotBlank
    @Pattern(regexp = "^(passport|national_id|drivers_license)$",
             message = "Document type must be passport, national_id, or drivers_license")
    private String documentType;

    @NotBlank @Size(max = 50)
    private String documentNumber;

    @NotNull
    @Future(message = "Document expiry date must be in the future")
    private LocalDate documentExpiryDate;

    @Size(max = 500)
    private String documentFrontUrl;

    @Size(max = 500)
    private String documentBackUrl;

    @Size(max = 500)
    private String selfieUrl;

    @Size(max = 100)
    private String employmentStatus;

    @Pattern(regexp = "^(Full-Time|Part-Time|Contract|Temporary|Intern)$",
             message = "Employment type must be Full-Time, Part-Time, Contract, Temporary, or Intern")
    private String employmentType;

    @Pattern(regexp = "^(Single|Married|Divorced|Widowed|Domestic Partner)$",
             message = "Marital status must be Single, Married, Divorced, Widowed, or Domestic Partner")
    private String maritalStatus;

    @Size(max = 200)
    private String sourceOfFunds;

    @Size(max = 50)
    private String annualIncome;
}
