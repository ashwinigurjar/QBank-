package com.qbank.dto.account;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record SwitchAccountRequest(
    @NotNull UUID accountId
) {}
