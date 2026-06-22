package com.qbank.controller;

import com.qbank.domain.Identity;
import com.qbank.exception.QBankException;
import com.qbank.repository.IdentityRepository;
import com.qbank.security.CustomerUserDetails;
import com.qbank.service.UserProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class UserProfileController {

    private final IdentityRepository identityRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserProfileService userProfileService;

    private Map<String, Object> toMap(Identity id) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id.getId().toString());
        m.put("email", id.getEmail());
        m.put("firstName", id.getFirstName());
        m.put("lastName", id.getLastName());
        m.put("phone", id.getPhoneNumber());
        m.put("dateOfBirth", id.getDateOfBirth() != null ? id.getDateOfBirth().toString() : null);
        m.put("isEmailVerified", id.isEmailVerified());
        m.put("isPhoneVerified", id.isPhoneVerified());
        m.put("twoFactorEnabled", id.isTwoFactorEnabled());
        m.put("createdAt", id.getCreatedAt() != null ? id.getCreatedAt().toString() : null);
        return m;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getProfile(
            @AuthenticationPrincipal CustomerUserDetails user) {
        Identity identity = identityRepository.findById(user.getIdentityId())
            .orElseThrow(() -> new QBankException("Profile not found", HttpStatus.NOT_FOUND));
        return ResponseEntity.ok(toMap(identity));
    }

    @PutMapping
    public ResponseEntity<Map<String, Object>> updateProfile(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestBody Map<String, String> body) {
        Identity identity = identityRepository.findById(user.getIdentityId())
            .orElseThrow(() -> new QBankException("Profile not found", HttpStatus.NOT_FOUND));
        if (body.containsKey("firstName")) identity.setFirstName(body.get("firstName"));
        if (body.containsKey("lastName")) identity.setLastName(body.get("lastName"));
        if (body.containsKey("phone") || body.containsKey("phoneNumber"))
            identity.setPhoneNumber(body.getOrDefault("phone", body.get("phoneNumber")));
        identityRepository.save(identity);
        return ResponseEntity.ok(toMap(identity));
    }

    @PatchMapping
    public ResponseEntity<Map<String, Object>> patchProfile(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestBody Map<String, String> body) {
        return updateProfile(user, body);
    }

    @PutMapping("/password")
    public ResponseEntity<Map<String, Object>> changePassword(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestBody Map<String, String> body) {
        Identity identity = identityRepository.findById(user.getIdentityId())
            .orElseThrow(() -> new QBankException("Profile not found", HttpStatus.NOT_FOUND));
        String currentPassword = body.get("currentPassword");
        String newPassword = body.get("newPassword");
        if (currentPassword == null || newPassword == null)
            throw new QBankException("currentPassword and newPassword are required", HttpStatus.BAD_REQUEST);
        if (!passwordEncoder.matches(currentPassword, identity.getPasswordHash()))
            throw new QBankException("Current password is incorrect", HttpStatus.UNAUTHORIZED);
        if (newPassword.length() < 8)
            throw new QBankException("Password must be at least 8 characters", HttpStatus.BAD_REQUEST);
        identity.setPasswordHash(passwordEncoder.encode(newPassword));
        identityRepository.save(identity);
        return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
    }

    @PutMapping("/2fa")
    public ResponseEntity<Map<String, Object>> update2fa(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestBody Map<String, Object> body) {
        Identity identity = identityRepository.findById(user.getIdentityId())
            .orElseThrow(() -> new QBankException("Profile not found", HttpStatus.NOT_FOUND));
        Object enabled = body.get("enabled");
        if (enabled != null) {
            identity.setTwoFactorEnabled(Boolean.parseBoolean(enabled.toString()));
            identityRepository.save(identity);
        }
        return ResponseEntity.ok(Map.of(
            "twoFactorEnabled", identity.isTwoFactorEnabled(),
            "message", "2FA settings updated"
        ));
    }

    @PostMapping("/pin")
    public ResponseEntity<Map<String, Object>> setPin(
            @AuthenticationPrincipal CustomerUserDetails user,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(userProfileService.setPin(user.getUserId(), body.get("pin")));
    }
}
