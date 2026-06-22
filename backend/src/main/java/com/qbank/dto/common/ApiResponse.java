package com.qbank.dto.common;

import java.util.Map;

public record ApiResponse(String message) {
    public static Map<String, String> ok(String message) {
        return Map.of("message", message);
    }
}
