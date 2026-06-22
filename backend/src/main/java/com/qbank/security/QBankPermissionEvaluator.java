package com.qbank.security;

import org.springframework.security.access.PermissionEvaluator;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.io.Serializable;

@Component
public class QBankPermissionEvaluator implements PermissionEvaluator {

    @Override
    public boolean hasPermission(Authentication authentication, Object targetDomainObject, Object permission) {
        if (authentication == null || !(authentication.getPrincipal() instanceof AdminUserDetails admin)) {
            return false;
        }
        return checkPermission(admin, targetDomainObject, permission);
    }

    @Override
    public boolean hasPermission(Authentication authentication, Serializable targetId,
                                 String targetType, Object permission) {
        if (authentication == null || !(authentication.getPrincipal() instanceof AdminUserDetails admin)) {
            return false;
        }
        return checkPermission(admin, targetType, permission);
    }

    private boolean checkPermission(AdminUserDetails admin, Object target, Object permission) {
        String perm = permission.toString();
        String role = admin.getRole();
        short level = admin.getLevel();

        return switch (perm) {
            case "kyc_approve" -> level >= 1 && (role.equals("compliance") || role.equals("superadmin"));
            case "kyc_approve_high_risk" -> level >= 2 && (role.equals("compliance") || role.equals("superadmin"));
            case "account_freeze" -> level >= 2 && (role.equals("operations") || role.equals("risk") || role.equals("superadmin"));
            case "sar_submit_for_review" -> level >= 2 && (role.equals("compliance") || role.equals("superadmin"));
            case "sar_final_submit" -> level >= 3 && (role.equals("compliance") || role.equals("superadmin"));
            case "fraud_assign" -> level >= 2 && (role.equals("risk") || role.equals("superadmin"));
            case "admin_user_manage" -> role.equals("superadmin");
            case "account_request_approve" -> level >= 1 && (role.equals("operations") || role.equals("superadmin"));
            default -> role.equals("superadmin");
        };
    }
}
