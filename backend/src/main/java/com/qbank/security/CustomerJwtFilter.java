package com.qbank.security;

import com.qbank.domain.Identity;
import com.qbank.repository.IdentityRepository;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Arrays;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class CustomerJwtFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final IdentityRepository identityRepository;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        // Admin routes are authenticated via Bearer token in JwtAuthFilter; applying
        // the customer cookie filter would overwrite the admin auth with ROLE_USER.
        return request.getRequestURI().startsWith("/api/admin/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String token = extractTokenFromCookies(request, "access_token");

        if (token != null && jwtService.isTokenValid(token)) {
            try {
                Claims claims = jwtService.parseToken(token);
                UUID identityId = UUID.fromString(claims.getSubject());
                UUID clientId = UUID.fromString(claims.get("clientId", String.class));
                String accountIdStr = claims.get("accountId", String.class);
                UUID accountId = accountIdStr != null ? UUID.fromString(accountIdStr) : null;
                String role = claims.get("role", String.class);

                Optional<Identity> identityOpt = identityRepository.findById(identityId);
                if (identityOpt.isPresent()) {
                    CustomerUserDetails userDetails = new CustomerUserDetails(
                        identityOpt.get(), accountId, clientId, role != null ? role : "owner"
                    );

                    UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities()
                    );
                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            } catch (Exception e) {
                log.debug("Failed to authenticate customer JWT: {}", e.getMessage());
            }
        }

        filterChain.doFilter(request, response);
    }

    private String extractTokenFromCookies(HttpServletRequest request, String cookieName) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        return Arrays.stream(cookies)
            .filter(c -> cookieName.equals(c.getName()))
            .map(Cookie::getValue)
            .findFirst()
            .orElse(null);
    }
}
