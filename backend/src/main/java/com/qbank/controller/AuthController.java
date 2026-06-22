package com.qbank.controller;

import com.qbank.dto.auth.*;
import com.qbank.dto.auth.OtpVerifyRequest;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.AuthService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final int ACCESS_TOKEN_MAX_AGE = 900;          // 15 min
    private static final int REFRESH_TOKEN_MAX_AGE = 7 * 24 * 3600; // 7 days

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response) {
        Map<String, Object> result = authService.register(request);
        setAuthCookies(response,
            (String) result.get("accessToken"),
            (String) result.get("refreshToken"));
        result.remove("accessToken");
        result.remove("refreshToken");
        result.remove("tokenType");
        result.remove("expiresIn");
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {
        Map<String, Object> result = authService.login(request);
        setAuthCookies(response,
            (String) result.get("accessToken"),
            (String) result.get("refreshToken"));
        result.remove("accessToken");
        result.remove("refreshToken");
        return ResponseEntity.ok(result);
    }

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refresh(
            HttpServletRequest request,
            HttpServletResponse response) {
        String refreshToken = extractCookie(request, "refresh_token");
        if (refreshToken == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "No refresh token"));
        }
        Map<String, Object> tokens = authService.refreshToken(refreshToken);
        setAuthCookies(response,
            (String) tokens.get("accessToken"),
            (String) tokens.get("refreshToken"));
        return ResponseEntity.ok(Map.of("message", "Token refreshed"));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(
            HttpServletRequest request,
            HttpServletResponse response) {
        String refreshToken = extractCookie(request, "refresh_token");
        if (refreshToken != null) {
            authService.logout(refreshToken);
        }
        clearAuthCookies(response);
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    @PostMapping("/verify-email-otp")
    public ResponseEntity<Map<String, Object>> verifyEmailOtp(
            @Valid @RequestBody OtpVerifyRequest request) {
        return ResponseEntity.ok(authService.verifyEmailOtp(request));
    }

    @PostMapping("/verify-phone-otp")
    public ResponseEntity<Map<String, Object>> verifyPhoneOtp(
            @Valid @RequestBody OtpVerifyRequest request) {
        return ResponseEntity.ok(authService.verifyPhoneOtp(request));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request.getEmail());
        return ResponseEntity.ok(Map.of("message",
            "If the email exists, a reset link has been sent"));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request.getToken(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("message", "Password reset successfully"));
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            @AuthenticationPrincipal CustomerUserDetails principal) {
        authService.changePassword(principal.getIdentityId(), request);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }

    private void setAuthCookies(HttpServletResponse response, String accessToken, String refreshToken) {
        if (accessToken != null) {
            response.addHeader("Set-Cookie", ResponseCookie.from("access_token", accessToken)
                .httpOnly(true).secure(false).path("/").maxAge(ACCESS_TOKEN_MAX_AGE).sameSite("Lax")
                .build().toString());
        }
        if (refreshToken != null) {
            response.addHeader("Set-Cookie", ResponseCookie.from("refresh_token", refreshToken)
                .httpOnly(true).secure(false).path("/").maxAge(REFRESH_TOKEN_MAX_AGE).sameSite("Lax")
                .build().toString());
        }
    }

    private void clearAuthCookies(HttpServletResponse response) {
        response.addHeader("Set-Cookie", ResponseCookie.from("access_token", "")
            .httpOnly(true).secure(false).path("/").maxAge(0).sameSite("Lax")
            .build().toString());
        response.addHeader("Set-Cookie", ResponseCookie.from("refresh_token", "")
            .httpOnly(true).secure(false).path("/").maxAge(0).sameSite("Lax")
            .build().toString());
    }

    private String extractCookie(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        return Arrays.stream(cookies)
            .filter(c -> name.equals(c.getName()))
            .map(Cookie::getValue)
            .findFirst()
            .orElse(null);
    }
}
