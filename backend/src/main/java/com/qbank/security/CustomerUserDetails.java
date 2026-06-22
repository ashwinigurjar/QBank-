package com.qbank.security;

import com.qbank.domain.Identity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public class CustomerUserDetails implements UserDetails {

    private final Identity identity;
    private final UUID accountId;
    private final UUID clientId;
    private final String role;

    public CustomerUserDetails(Identity identity, UUID accountId, UUID clientId, String role) {
        this.identity = identity;
        this.accountId = accountId;
        this.clientId = clientId;
        this.role = role;
    }

    public UUID getIdentityId() {
        return identity.getId();
    }

    public UUID getUserId() {
        return identity.getId();
    }

    public UUID getAccountId() {
        return accountId;
    }

    public UUID getClientId() {
        return clientId;
    }

    public Identity getIdentity() {
        return identity;
    }

    public String getRole() {
        return role;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.toUpperCase()));
    }

    @Override
    public String getPassword() {
        return identity.getPasswordHash();
    }

    @Override
    public String getUsername() {
        return identity.getEmail();
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
