package com.qbank.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.Key;
import java.util.Date;
import java.util.UUID;

@Service
@Slf4j
public class JwtService {

    @Value("${app.jwt.secret:dGhpcy1pcy1hLXZlcnktc2VjcmV0LWtleS1mb3ItcWJhbmstYXBwbGljYXRpb24tand0LXNlY3JldC0yMDI0}")
    private String jwtSecret;

    // Customer tokens: 15 min; override with app.jwt.access-token-expiry-ms
    @Value("${app.jwt.access-token-expiry-ms:900000}")
    private long accessTokenExpiryMs;

    // Admin tokens: 8 hours so compliance teams don't get logged out mid-session
    @Value("${app.admin.jwt.access-token-expiry-ms:28800000}")
    private long adminAccessTokenExpiryMs;

    public String generateAccessToken(UUID subjectId, UUID clientId, String role) {
        JwtBuilder builder = Jwts.builder()
            .setSubject(subjectId.toString())
            .claim("role", role)
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + accessTokenExpiryMs))
            .signWith(getSigningKey(), SignatureAlgorithm.HS256);
        if (clientId != null) {
            builder.claim("clientId", clientId.toString());
        }
        return builder.compact();
    }

    public String generateAdminAccessToken(UUID subjectId, UUID clientId, String role) {
        JwtBuilder builder = Jwts.builder()
            .setSubject(subjectId.toString())
            .claim("type", "admin")
            .claim("role", role)
            .setIssuedAt(new Date())
            .setExpiration(new Date(System.currentTimeMillis() + adminAccessTokenExpiryMs))
            .signWith(getSigningKey(), SignatureAlgorithm.HS256);
        if (clientId != null) {
            builder.claim("clientId", clientId.toString());
        }
        return builder.compact();
    }

    public Claims validateToken(String token) {
        return Jwts.parserBuilder()
            .setSigningKey(getSigningKey())
            .build()
            .parseClaimsJws(token)
            .getBody();
    }

    public UUID extractClientId(String token) {
        return UUID.fromString(validateToken(token).getSubject());
    }

    public String extractRole(String token) {
        return validateToken(token).get("role", String.class);
    }

    public boolean isTokenValid(String token) {
        try {
            validateToken(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public Claims parseToken(String token) {
        return validateToken(token);
    }

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }
}
