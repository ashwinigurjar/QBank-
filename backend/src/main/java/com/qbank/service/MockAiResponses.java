package com.qbank.service;

import java.util.List;
import java.util.Map;
import java.util.Random;

public class MockAiResponses {

    private static final String[] CATEGORIES = {
        "Groceries", "Transport", "Dining", "Shopping", "Bills", "Entertainment", "Healthcare", "International", "Other"
    };
    private static final Random random = new Random();

    public static Map<String, Object> kycParsedData() {
        return Map.of(
            "stages", List.of("document_read", "selfie_match", "address_extraction", "field_prefill"),
            "parsedData", Map.of(
                "firstName", "John",
                "lastName", "Smith",
                "dateOfBirth", "1990-05-15",
                "addressLine1", "123 High Street",
                "city", "London",
                "postcode", "SW1A 1AA",
                "country", "United Kingdom"
            ),
            "selfieMatchScore", 0.94,
            "selfieMatchPassed", true
        );
    }

    public static Map<String, Object> paymentReference() {
        return Map.of(
            "extractedReference", "INV-2024-" + (1000 + random.nextInt(9000)),
            "confidence", 0.92
        );
    }

    public static String randomCategory() {
        return CATEGORIES[random.nextInt(CATEGORIES.length)];
    }

    public static Map<String, Object> insights() {
        return Map.of(
            "spendingBreakdown", Map.of(
                "Groceries", 28.5,
                "Transport", 15.2,
                "Dining", 18.3,
                "Shopping", 12.1,
                "Bills", 16.4,
                "Entertainment", 9.5
            ),
            "recommendations", List.of(
                Map.of("title", "Reduce dining expenses", "description", "You spent 18% on dining this month, 5% above average."),
                Map.of("title", "Consider FX savings", "description", "USD rate is favorable for your upcoming international payments."),
                Map.of("title", "Budget alert: Shopping", "description", "Shopping expenses are approaching your monthly limit.")
            ),
            "ariaNudge", "You're on track this month! Dining is slightly high — consider cooking at home 2 more times this week.",
            "cashFlowSummary", Map.of(
                "totalIncome", 4500.00,
                "totalExpenses", 2850.00,
                "netCashFlow", 1650.00
            )
        );
    }
}
