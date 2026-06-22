package com.qbank.security;

import org.springframework.core.MethodParameter;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

import java.util.UUID;

/**
 * Resolves {@code @AuthenticationPrincipal UUID} parameters by extracting the
 * identity ID from {@link CustomerUserDetails}, or the admin ID from
 * {@link AdminUserDetails}. This lets existing controllers keep their
 * {@code @AuthenticationPrincipal UUID clientId} signatures unchanged.
 */
public class UuidPrincipalArgumentResolver implements HandlerMethodArgumentResolver {

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return parameter.hasParameterAnnotation(AuthenticationPrincipal.class)
            && UUID.class.isAssignableFrom(parameter.getParameterType());
    }

    @Override
    public Object resolveArgument(MethodParameter parameter,
                                  ModelAndViewContainer mavContainer,
                                  NativeWebRequest webRequest,
                                  WebDataBinderFactory binderFactory) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return null;
        }
        Object principal = auth.getPrincipal();
        if (principal instanceof CustomerUserDetails details) {
            return details.getClientId(); // bank UUID — correct FK for all DB tables
        }
        if (principal instanceof AdminUserDetails details) {
            return details.getAdminId();
        }
        if (principal instanceof UUID uuid) {
            return uuid;
        }
        return null;
    }
}
