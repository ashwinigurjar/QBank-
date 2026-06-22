package com.qbank.service;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;

@Service
public class ReferenceGeneratorService {

    private static final String ALPHANUMERIC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final String NUMERIC = "0123456789";
    private final SecureRandom random = new SecureRandom();

    public String generateKycReference() {
        return "APP-" + randomAlphanumeric(6);
    }

    public String generateFraudCaseReference() {
        return "FRD-" + randomAlphanumeric(6);
    }

    public String generateSarReference() {
        return "SAR-" + randomAlphanumeric(8);
    }

    public String generateEscalationReference() {
        return "ESC-" + randomAlphanumeric(6);
    }

    public String generateApprovalReference() {
        return "APR-" + randomAlphanumeric(6);
    }

    public String generateCustomerId() {
        return "QBNK-" + randomNumeric(6);
    }

    public String generateAccountNumber() {
        return randomNumeric(8);
    }

    public String generatePaymentReference() {
        return "QBP-" + randomAlphanumeric(6);
    }

    private String randomAlphanumeric(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(ALPHANUMERIC.charAt(random.nextInt(ALPHANUMERIC.length())));
        }
        return sb.toString();
    }

    private String randomNumeric(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(NUMERIC.charAt(random.nextInt(NUMERIC.length())));
        }
        return sb.toString();
    }
}
