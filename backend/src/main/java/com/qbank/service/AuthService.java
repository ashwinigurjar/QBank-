package com.qbank.service;

import com.qbank.domain.Account;
import com.qbank.domain.CurrencyAccount;
import com.qbank.domain.Identity;
import com.qbank.domain.PasswordResetToken;
import com.qbank.domain.RefreshToken;
import com.qbank.dto.auth.ChangePasswordRequest;
import com.qbank.dto.auth.LoginRequest;
import com.qbank.dto.auth.OtpVerifyRequest;
import com.qbank.dto.auth.RegisterRequest;
import com.qbank.exception.QBankException;
import com.qbank.domain.AccountMembership;
import com.qbank.repository.AccountMembershipRepository;
import com.qbank.repository.AccountRepository;
import com.qbank.repository.CurrencyAccountRepository;
import com.qbank.repository.IdentityRepository;
import com.qbank.repository.PasswordResetTokenRepository;
import com.qbank.repository.RefreshTokenRepository;
import com.qbank.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    // The single demo bank tenant ID from V2 seed data
    private static final UUID DEMO_CLIENT_ID =
        UUID.fromString("11111111-1111-1111-1111-111111111111");

    private final IdentityRepository identityRepository;
    private final AccountRepository accountRepository;
    private final AccountMembershipRepository accountMembershipRepository;
    private final CurrencyAccountRepository currencyAccountRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final OtpService otpService;
    private final EmailService emailService;

    @Value("${jwt.refresh-token-expiry-ms}")
    private long refreshTokenExpiryMs;

    @Transactional
    public Map<String, Object> register(RegisterRequest request) {
        if (identityRepository.existsByClientIdAndEmail(DEMO_CLIENT_ID,
                request.getEmail().toLowerCase())) {
            throw new QBankException("Email already registered", HttpStatus.CONFLICT);
        }

        LocalDate dob;
        try {
            dob = LocalDate.parse(request.getDateOfBirth());
        } catch (DateTimeParseException e) {
            throw new QBankException("Invalid date of birth format. Use YYYY-MM-DD",
                HttpStatus.BAD_REQUEST);
        }

        Identity identity = Identity.builder()
            .clientId(DEMO_CLIENT_ID)
            .email(request.getEmail().toLowerCase())
            .passwordHash(passwordEncoder.encode(request.getPassword()))
            .firstName(request.getFirstName())
            .lastName(request.getLastName())
            .phoneNumber(request.getPhoneNumber())
            .dateOfBirth(dob)
            .isEmailVerified(false)
            .isPhoneVerified(false)
            .twoFactorEnabled(false)
            .build();

        identity = identityRepository.save(identity);

        String accountNumber = "ACC" + System.currentTimeMillis();
        String customerId = "CUS" + identity.getId().toString().replace("-", "").substring(0, 10);
        String accountType = request.getAccountType() != null ? request.getAccountType() : "individual";
        String currency = request.getNativeCurrency() != null ? request.getNativeCurrency() : "USD";
        String country = request.getCountryOfResidence() != null ? request.getCountryOfResidence() : "US";

        Account account = Account.builder()
            .clientId(DEMO_CLIENT_ID)
            .identityId(identity.getId())
            .accountType(accountType)
            .accountNumber(accountNumber)
            .customerId(customerId)
            .countryOfResidence(country)
            .nativeCurrency(currency)
            .status("pending_kyc")
            .build();
        account = accountRepository.save(account);

        CurrencyAccount currencyAccount = CurrencyAccount.builder()
            .accountId(account.getId())
            .clientId(DEMO_CLIENT_ID)
            .currency(currency)
            .balance(java.math.BigDecimal.ZERO)
            .status("active")
            .build();
        currencyAccountRepository.save(currencyAccount);

        AccountMembership membership = AccountMembership.builder()
            .clientId(DEMO_CLIENT_ID)
            .identityId(identity.getId())
            .accountId(account.getId())
            .role("owner")
            .status("active")
            .joinedAt(Instant.now())
            .build();
        accountMembershipRepository.save(membership);

        String emailOtp = otpService.generateOtp();
        otpService.storeOtp(identity.getId(), "email", emailOtp);
        emailService.sendOtp(identity.getEmail(), emailOtp, "email");

        String phoneOtp = otpService.generateOtp();
        otpService.storeOtp(identity.getId(), "phone", phoneOtp);
        emailService.sendOtp(identity.getEmail(), phoneOtp, "phone");

        Map<String, Object> tokens = generateTokens(identity);
        Map<String, Object> result = new HashMap<>();
        result.put("identityId", identity.getId());
        result.put("accountId", account.getId());
        result.put("kycStatus", "pending_kyc");
        result.put("message", "Registration successful. Check your email for OTP codes.");
        result.put("accessToken", tokens.get("accessToken"));
        result.put("refreshToken", tokens.get("refreshToken"));
        result.put("tokenType", "Bearer");
        result.put("expiresIn", 900);
        return result;
    }

    @Transactional
    public Map<String, Object> verifyEmailOtp(OtpVerifyRequest request) {
        Identity identity = identityRepository.findById(request.getIdentityId())
            .orElseThrow(() -> new QBankException("Identity not found", HttpStatus.NOT_FOUND));

        if (!otpService.validateOtp(request.getIdentityId(), "email", request.getOtp())) {
            throw new QBankException("Invalid or expired OTP", HttpStatus.BAD_REQUEST);
        }

        identity.setEmailVerified(true);
        identityRepository.save(identity);
        return Map.of("verified", true);
    }

    @Transactional
    public Map<String, Object> verifyPhoneOtp(OtpVerifyRequest request) {
        Identity identity = identityRepository.findById(request.getIdentityId())
            .orElseThrow(() -> new QBankException("Identity not found", HttpStatus.NOT_FOUND));

        if (!otpService.validateOtp(request.getIdentityId(), "phone", request.getOtp())) {
            throw new QBankException("Invalid or expired OTP", HttpStatus.BAD_REQUEST);
        }

        identity.setPhoneVerified(true);
        identityRepository.save(identity);
        return Map.of("verified", true);
    }

    public Map<String, Object> login(LoginRequest request) {
        Identity identity = identityRepository
            .findByClientIdAndEmail(DEMO_CLIENT_ID, request.getEmail().toLowerCase())
            .orElseThrow(() -> new QBankException("Invalid credentials", HttpStatus.UNAUTHORIZED));

        if (!passwordEncoder.matches(request.getPassword(), identity.getPasswordHash())) {
            throw new QBankException("Invalid credentials", HttpStatus.UNAUTHORIZED);
        }

        List<AccountMembership> identityMemberships =
            accountMembershipRepository.findByClientIdAndIdentityId(DEMO_CLIENT_ID, identity.getId());
        List<UUID> memberAccountIds = identityMemberships.stream()
            .map(AccountMembership::getAccountId)
            .collect(Collectors.toList());
        List<Account> accounts = accountRepository.findAllById(memberAccountIds);
        Map<UUID, String> roleByAccountId = identityMemberships.stream()
            .collect(Collectors.toMap(AccountMembership::getAccountId, AccountMembership::getRole));
        List<Map<String, Object>> memberships = accounts.stream()
            .map(a -> {
                Map<String, Object> m = new HashMap<>();
                m.put("accountId", a.getId());
                m.put("accountName", a.getAlias() != null ? a.getAlias()
                    : (a.getAccountType() != null ? a.getAccountType() : "Account"));
                m.put("accountType", a.getAccountType() != null ? a.getAccountType() : "individual");
                m.put("role", roleByAccountId.getOrDefault(a.getId(), "owner"));
                return m;
            })
            .collect(Collectors.toList());

        String rawAccountStatus = accounts.isEmpty() ? "not_started" : accounts.get(0).getStatus();
        String kycStatus = switch (rawAccountStatus) {
            case "active"  -> "approved";
            case "closed"  -> "rejected";
            default        -> rawAccountStatus;
        };
        Map<String, Object> tokens = generateTokens(identity);

        Map<String, Object> result = new HashMap<>();
        result.put("identityId", identity.getId());
        result.put("requiresMfa", false);
        result.put("memberships", memberships);
        result.put("selectedAccountId", accounts.isEmpty() ? null : accounts.get(0).getId());
        result.put("kycStatus", kycStatus);
        result.put("accessToken", tokens.get("accessToken"));
        result.put("refreshToken", tokens.get("refreshToken"));
        return result;
    }

    @Transactional
    public Map<String, Object> refreshToken(String token) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(token)
            .orElseThrow(() -> new QBankException("Invalid refresh token", HttpStatus.UNAUTHORIZED));

        if (refreshToken.getRevokedAt() != null) {
            throw new QBankException("Refresh token revoked", HttpStatus.UNAUTHORIZED);
        }

        if (refreshToken.getExpiresAt().isBefore(Instant.now())) {
            throw new QBankException("Refresh token expired", HttpStatus.UNAUTHORIZED);
        }

        Identity identity = identityRepository.findById(refreshToken.getIdentityId())
            .orElseThrow(() -> new QBankException("Identity not found", HttpStatus.NOT_FOUND));

        refreshToken.setRevokedAt(Instant.now());
        refreshTokenRepository.save(refreshToken);

        return generateTokens(identity);
    }

    @Transactional
    public void logout(String token) {
        refreshTokenRepository.findByToken(token).ifPresent(rt -> {
            rt.setRevokedAt(Instant.now());
            refreshTokenRepository.save(rt);
        });
    }

    @Transactional
    public void forgotPassword(String email) {
        identityRepository.findByClientIdAndEmail(DEMO_CLIENT_ID, email.toLowerCase())
            .ifPresent(identity -> {
                passwordResetTokenRepository.deleteByClientId(identity.getId());

                PasswordResetToken token = PasswordResetToken.builder()
                    .token(UUID.randomUUID().toString())
                    .clientId(identity.getId())
                    .expiresAt(Instant.now().plusSeconds(3600))
                    .used(false)
                    .build();
                passwordResetTokenRepository.save(token);

                log.info("Password reset token for {}: {}", email, token.getToken());
            });
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(token)
            .orElseThrow(() ->
                new QBankException("Invalid or expired reset token", HttpStatus.BAD_REQUEST));

        if (resetToken.isUsed()) {
            throw new QBankException("Reset token already used", HttpStatus.BAD_REQUEST);
        }

        if (resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new QBankException("Reset token expired", HttpStatus.BAD_REQUEST);
        }

        Identity identity = identityRepository.findById(resetToken.getClientId())
            .orElseThrow(() ->
                new QBankException("Identity not found", HttpStatus.NOT_FOUND));

        identity.setPasswordHash(passwordEncoder.encode(newPassword));
        identityRepository.save(identity);

        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);

        refreshTokenRepository.deleteByIdentityId(identity.getId());
    }

    @Transactional
    public void changePassword(UUID identityId, ChangePasswordRequest request) {
        Identity identity = identityRepository.findById(identityId)
            .orElseThrow(() ->
                new QBankException("Identity not found", HttpStatus.NOT_FOUND));

        if (!passwordEncoder.matches(request.getCurrentPassword(), identity.getPasswordHash())) {
            throw new QBankException("Current password is incorrect", HttpStatus.BAD_REQUEST);
        }

        if (passwordEncoder.matches(request.getNewPassword(), identity.getPasswordHash())) {
            throw new QBankException("New password must be different from current password",
                HttpStatus.BAD_REQUEST);
        }

        identity.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        identityRepository.save(identity);

        refreshTokenRepository.deleteByIdentityId(identityId);
    }

    public Map<String, Object> generateTokens(Identity identity) {
        String accessToken = jwtService.generateAccessToken(
            identity.getId(), identity.getClientId(), "USER");

        String rawToken = UUID.randomUUID().toString();
        RefreshToken refreshToken = RefreshToken.builder()
            .token(rawToken)
            .tokenHash(hashToken(rawToken))
            .clientId(identity.getClientId())
            .identityId(identity.getId())
            .expiresAt(Instant.now().plusMillis(refreshTokenExpiryMs))
            .build();
        refreshTokenRepository.save(refreshToken);

        return Map.of(
            "accessToken", accessToken,
            "refreshToken", rawToken,
            "tokenType", "Bearer",
            "expiresIn", 900,
            "identity", Map.of(
                "id", identity.getId(),
                "email", identity.getEmail(),
                "firstName", identity.getFirstName(),
                "lastName", identity.getLastName(),
                "clientId", identity.getClientId()
            )
        );
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("SHA-256 not available", e);
        }
    }
}
