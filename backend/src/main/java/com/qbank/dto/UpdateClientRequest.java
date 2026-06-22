package com.qbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UpdateClientRequest {

    @Size(min = 1, max = 100)
    private String firstName;

    @Size(min = 1, max = 100)
    private String lastName;

    @Pattern(regexp = "^\\+?[1-9]\\d{1,14}$", message = "Invalid phone number format")
    private String phoneNumber;

    private String address;
    private String city;
    private String country;
    private String postalCode;

    @Pattern(
        regexp = "Single|Married|Divorced|Widowed|Domestic Partner",
        message = "Invalid marital status"
    )
    private String maritalStatus;

    @Pattern(
        regexp = "Full-Time|Part-Time|Contract|Temporary|Intern",
        message = "Invalid employment type"
    )
    private String employmentType;

    private String occupation;
    private String employer;
}
