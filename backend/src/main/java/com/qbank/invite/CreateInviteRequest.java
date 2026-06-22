package com.qbank.invite;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class CreateInviteRequest {

    @NotBlank
    @Email
    private String email;

    @Pattern(regexp = "^(admin|member|viewer)$", message = "Role must be admin, member, or viewer")
    private String role;
}
