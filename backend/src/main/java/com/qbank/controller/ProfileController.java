package com.qbank.controller;

import com.qbank.domain.Client;
import com.qbank.dto.profile.UpdatePinRequest;
import com.qbank.dto.profile.UpdateProfileRequest;
import com.qbank.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/profile-legacy")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<Client> getProfile(@AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(profileService.getProfile(clientId));
    }

    @PatchMapping
    public ResponseEntity<Client> updateProfile(
            @Valid @RequestBody UpdateProfileRequest request,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(profileService.updateProfile(clientId, request));
    }

    @PostMapping("/avatar")
    public ResponseEntity<Map<String, Object>> uploadAvatar(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UUID clientId) {
        return ResponseEntity.ok(profileService.uploadAvatar(clientId, file));
    }

    @PutMapping("/pin")
    public ResponseEntity<Map<String, Object>> updatePin(
            @Valid @RequestBody UpdatePinRequest request,
            @AuthenticationPrincipal UUID clientId) {
        profileService.updatePin(clientId, request);
        return ResponseEntity.ok(Map.of("message", "PIN updated successfully"));
    }
}
