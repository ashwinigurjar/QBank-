package com.qbank.controller;

import com.qbank.domain.AdminUser;
import com.qbank.dto.auth.LoginRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.AdminUserRepository;
import com.qbank.security.JwtService;
import com.qbank.service.EmailService;
import com.qbank.service.OtpService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/auth")
@RequiredArgsConstructor
public class AdminAuthController {

    private static final UUID DEMO_CLIENT_ID =
        UUID.fromString("11111111-1111-1111-1111-111111111111");
    private static final String MFA_SESSION_PREFIX = "admin:mfa:session:";

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final OtpService otpService;
    private final EmailService emailService;
    private final StringRedisTemplate stringRedisTemplate;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@Valid @RequestBody LoginRequest request) {
        AdminUser admin = adminUserRepository
            .findByClientIdAndEmail(DEMO_CLIENT_ID, request.getEmail().toLowerCase())
            .orElseThrow(() -> new QBankException("Invalid credentials", HttpStatus.UNAUTHORIZED));

        if (!admin.isActive()) {
            throw new QBankException("Account is disabled", HttpStatus.FORBIDDEN);
        }

        if (!passwordEncoder.matches(request.getPassword(), admin.getPasswordHash())) {
            throw new QBankException("Invalid credentials", HttpStatus.UNAUTHORIZED);
        }

        // Generate OTP and session
        String otp = otpService.generateOtp();
        String sessionId = UUID.randomUUID().toString();

        // Store session → adminId mapping (10-minute TTL)
        stringRedisTemplate.opsForValue().set(
            MFA_SESSION_PREFIX + sessionId,
            admin.getId().toString(),
            Duration.ofMinutes(10)
        );

        // Store OTP via OtpService
        otpService.storeOtp(admin.getId(), "admin_mfa", otp);

        // Send OTP email to admin (delivered to Mailpit in dev/demo)
        emailService.sendAdminMfaEmail(admin.getEmail(), otp);

        return ResponseEntity.ok(Map.of(
            "mfaRequired", true,
            "sessionId", sessionId,
            "maskedEmail", maskEmail(admin.getEmail())
        ));
    }

    @PostMapping("/verify-mfa")
    public ResponseEntity<Map<String, Object>> verifyMfa(@RequestBody Map<String, String> request) {
        String sessionId = request.get("sessionId");
        String code = request.get("code");

        if (sessionId == null || code == null || code.length() != 6) {
            throw new QBankException("Invalid request", HttpStatus.BAD_REQUEST);
        }

        // Look up adminId from session
        String adminIdStr = stringRedisTemplate.opsForValue().get(MFA_SESSION_PREFIX + sessionId);
        if (adminIdStr == null) {
            throw new QBankException("Session expired or invalid. Please log in again.", HttpStatus.UNAUTHORIZED);
        }

        UUID adminId = UUID.fromString(adminIdStr);

        // Validate OTP (also deletes it from Redis on success)
        if (!otpService.validateOtp(adminId, "admin_mfa", code)) {
            throw new QBankException("Invalid or expired MFA code", HttpStatus.UNAUTHORIZED);
        }

        // Clean up session
        stringRedisTemplate.delete(MFA_SESSION_PREFIX + sessionId);

        // Load admin and generate JWT
        AdminUser admin = adminUserRepository.findByIdAndClientId(adminId, DEMO_CLIENT_ID)
            .orElseThrow(() -> new QBankException("Admin not found", HttpStatus.UNAUTHORIZED));

        String accessToken = jwtService.generateAdminAccessToken(
            admin.getId(), admin.getClientId(), admin.getRole());

        return ResponseEntity.ok(Map.of(
            "accessToken", accessToken,
            "tokenType", "Bearer",
            "expiresIn", 900,
            "admin", Map.of(
                "id", admin.getId(),
                "email", admin.getEmail(),
                "fullName", admin.getFullName(),
                "role", admin.getRole(),
                "level", admin.getLevel(),
                "clientId", admin.getClientId()
            )
        ));
    }

    private String maskEmail(String email) {
        int atIdx = email.indexOf('@');
        if (atIdx <= 2) return email;
        return email.substring(0, 2) + "*".repeat(atIdx - 2) + email.substring(atIdx);
    }
}
