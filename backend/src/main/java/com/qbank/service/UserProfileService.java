package com.qbank.service;

import com.qbank.domain.User;
import com.qbank.exception.QBankException;
import com.qbank.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public Map<String, Object> getProfile(UUID userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> QBankException.notFound("User not found"));
        return toMap(user);
    }

    @Transactional
    public Map<String, Object> updateProfile(UUID userId, Map<String, String> updates) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> QBankException.notFound("User not found"));
        if (updates.containsKey("firstName")) user.setFirstName(updates.get("firstName"));
        if (updates.containsKey("lastName")) user.setLastName(updates.get("lastName"));
        if (updates.containsKey("phone")) user.setPhone(updates.get("phone"));
        userRepository.save(user);
        return toMap(user);
    }

    @Transactional
    public Map<String, Object> setPin(UUID userId, String pin) {
        if (pin == null || pin.length() != 6 || !pin.matches("\\d{6}")) {
            throw QBankException.badRequest("PIN must be exactly 6 digits");
        }
        User user = userRepository.findById(userId)
            .orElseThrow(() -> QBankException.notFound("User not found"));
        user.setPinHash(passwordEncoder.encode(pin));
        userRepository.save(user);
        return Map.of("message", "PIN set successfully");
    }

    private Map<String, Object> toMap(User u) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("userId", u.getId());
        map.put("email", u.getEmail());
        map.put("firstName", u.getFirstName());
        map.put("lastName", u.getLastName());
        map.put("phone", u.getPhone());
        map.put("role", u.getRole());
        map.put("status", u.getStatus());
        map.put("mfaEnabled", u.isMfaEnabled());
        map.put("createdAt", u.getCreatedAt());
        return map;
    }
}
