package com.qbank.auth;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.UUID;

@Getter
@AllArgsConstructor
public class JwtPrincipal {
    private final UUID identityId;
    private final UUID accountId;
    private final String clientId;
    private final String role;
}
