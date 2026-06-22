package com.qbank.security;

import com.qbank.domain.AdminUser;
import com.qbank.domain.Identity;
import com.qbank.repository.AdminUserRepository;
import com.qbank.repository.IdentityRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final IdentityRepository identityRepository;
    private final AdminUserRepository adminUserRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                     HttpServletResponse response,
                                     FilterChain filterChain) throws ServletException, IOException {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);
        try {
            Claims claims = jwtService.parseToken(token);

            String role = claims.get("role", String.class);
            UUID subjectId = UUID.fromString(claims.getSubject());

            UserDetails userDetails;
            // Use native query to bypass Hibernate @Filter on AdminUser that would block findById
            AdminUser adminUser = adminUserRepository.findByIdNative(subjectId).orElse(null);
            if (adminUser != null) {
                userDetails = new AdminUserDetails(adminUser);
            } else {
                // Customer token: subject = identityId
                Identity identity = identityRepository.findById(subjectId).orElse(null);
                if (identity == null) {
                    filterChain.doFilter(request, response);
                    return;
                }
                String clientIdStr = claims.get("clientId", String.class);
                String accountIdStr = claims.get("accountId", String.class);
                UUID clientId = clientIdStr != null ? UUID.fromString(clientIdStr) : null;
                UUID accountId = accountIdStr != null ? UUID.fromString(accountIdStr) : null;
                userDetails = new CustomerUserDetails(identity, accountId, clientId,
                    role != null ? role : "USER");
            }

            UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
            SecurityContextHolder.getContext().setAuthentication(auth);
        } catch (JwtException | IllegalArgumentException e) {
            // Invalid token — continue without authentication
        }

        filterChain.doFilter(request, response);
    }
}
