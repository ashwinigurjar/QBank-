package com.qbank.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class QBankException extends RuntimeException {
    private final HttpStatus status;

    public QBankException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public static QBankException notFound(String message) {
        return new QBankException(message, HttpStatus.NOT_FOUND);
    }

    public static QBankException notFound(String code, String message) {
        return new QBankException(message, HttpStatus.NOT_FOUND);
    }

    public static QBankException badRequest(String message) {
        return new QBankException(message, HttpStatus.BAD_REQUEST);
    }

    public static QBankException badRequest(String code, String message) {
        return new QBankException(message, HttpStatus.BAD_REQUEST);
    }

    public static QBankException forbidden(String code, String message) {
        return new QBankException(message, HttpStatus.FORBIDDEN);
    }

    public static QBankException conflict(String message) {
        return new QBankException(message, HttpStatus.CONFLICT);
    }
}
