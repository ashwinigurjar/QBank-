package com.qbank.security;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.hibernate.Session;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.UUID;

@Component
@Slf4j
public class TenantFilterInterceptor implements HandlerInterceptor {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return true;
        }

        UUID clientId = null;
        Object principal = auth.getPrincipal();
        if (principal instanceof CustomerUserDetails details) {
            clientId = details.getClientId();
        } else if (principal instanceof AdminUserDetails details) {
            clientId = details.getClientId();
        }

        if (clientId != null) {
            try {
                Session session = entityManager.unwrap(Session.class);
                session.enableFilter("clientIdFilter").setParameter("clientId", clientId);
            } catch (Exception e) {
                log.debug("Could not enable tenant filter: {}", e.getMessage());
            }
        }

        return true;
    }
}
