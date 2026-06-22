package com.qbank.dto.card;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class UpdateCardRequest {
    private String status; // active, frozen, cancelled
    private BigDecimal dailyLimit;
    private BigDecimal monthlyLimit;
    private String alias;
}
