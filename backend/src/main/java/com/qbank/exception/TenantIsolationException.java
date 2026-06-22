package com.qbank.exception;

import org.springframework.http.HttpStatus;

public class TenantIsolationException extends QBankException {

    public TenantIsolationException() {
        super("Access denied: tenant isolation violation", HttpStatus.FORBIDDEN);
    }
}
