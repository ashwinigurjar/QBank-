package com.qbank.util;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.util.Random;

@Component
public class IbanGenerator {

    private static final String COUNTRY_CODE = "GB";
    private static final String BANK_CODE = "QBNK";
    private static final Random RANDOM = new SecureRandom();

    public String generate() {
        // Simplified IBAN format: GB + check digits + bank code + account number
        String accountNumber = String.format("%016d",
            Math.abs(RANDOM.nextLong()) % 10_000_000_000_000_000L);
        String checkDigits = String.format("%02d", (RANDOM.nextInt(97) + 1));
        return COUNTRY_CODE + checkDigits + BANK_CODE + accountNumber;
    }

    public String generateAccountNumber() {
        return String.format("QB%010d",
            Math.abs(RANDOM.nextLong()) % 10_000_000_000L);
    }
}
