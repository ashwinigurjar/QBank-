package com.qbank.dto.payment;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

@Data
public class PaymentIntentRequest {

    @NotNull(message = "Source currency account is required")
    private UUID fromCurrencyAccountId;

    private UUID savedPayeeId;

    private RecipientDetails recipientDetails;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    private BigDecimal amount;

    @NotBlank(message = "Recipient currency is required")
    private String recipientCurrency;

    private String reference;

    @NotBlank(message = "Payment rail is required")
    private String paymentRail;

    @Data
    public static class RecipientDetails {
        private String displayName;
        private String currency;
        private Map<String, Object> bankIdentifiers;
    }
}
