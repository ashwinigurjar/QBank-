package com.qbank.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class OtpService {

    private static final int OTP_LENGTH = 6;
    private static final Duration OTP_TTL = Duration.ofMinutes(10);

    private final RedisTemplate<String, String> stringRedisTemplate;
    private final SecureRandom secureRandom = new SecureRandom();

    public String generateOtp() {
        int code = 100000 + secureRandom.nextInt(900000);
        return String.valueOf(code);
    }

    public void storeOtp(UUID identityId, String type, String otp) {
        String key = buildKey(identityId, type);
        stringRedisTemplate.opsForValue().set(key, otp, OTP_TTL);
        log.debug("Stored OTP for identity {} type {}", identityId, type);
    }

    public boolean validateOtp(UUID identityId, String type, String otp) {
        String key = buildKey(identityId, type);
        String stored = stringRedisTemplate.opsForValue().get(key);
        if (stored != null && stored.equals(otp)) {
            stringRedisTemplate.delete(key);
            return true;
        }
        return false;
    }

    public boolean hasValidOtp(UUID identityId, String type) {
        String key = buildKey(identityId, type);
        return Boolean.TRUE.equals(stringRedisTemplate.hasKey(key));
    }

    private String buildKey(UUID identityId, String type) {
        return "otp:" + identityId + ":" + type;
    }
}
