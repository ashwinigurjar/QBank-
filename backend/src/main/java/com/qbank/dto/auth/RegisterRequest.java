package com.qbank.dto.auth;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class RegisterRequest {
    @NotBlank @Size(min = 1, max = 100)
    private String firstName;

    @NotBlank @Size(min = 1, max = 100)
    private String lastName;

    @NotBlank @Email
    private String email;

    @NotBlank
    @Size(min = 8, max = 128)
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$",
        message = "Password must contain uppercase, lowercase, digit, and special character"
    )
    private String password;

    @Pattern(regexp = "^\\+?[1-9]\\d{6,14}$", message = "Invalid phone number")
    private String phoneNumber;

    @NotBlank
    private String dateOfBirth;

    private String countryOfResidence;

    private String accountType;

    private String nativeCurrency;
}
