package com.qbank.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CreateAdminUserRequest {

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 8, max = 100)
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$",
        message = "Password must contain uppercase, lowercase, digit, and special character"
    )
    private String password;

    @NotBlank
    private String firstName;

    @NotBlank
    private String lastName;

    @NotBlank
    @Pattern(regexp = "ADMIN|SUPER_ADMIN", message = "Role must be ADMIN or SUPER_ADMIN")
    private String role;
}
