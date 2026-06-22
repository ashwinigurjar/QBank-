package com.qbank.dto.admin;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class AdminUserRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Full name is required")
    @Size(max = 255, message = "Full name must not exceed 255 characters")
    private String fullName;

    @NotBlank(message = "Role is required")
    @Pattern(regexp = "^(compliance|risk|operations|superadmin)$", message = "Invalid role")
    private String role;

    @NotNull(message = "Level is required")
    @Min(value = 1, message = "Level must be at least 1")
    @Max(value = 4, message = "Level must not exceed 4")
    private Short level;

    private String password;

    private Boolean isActive;
}
