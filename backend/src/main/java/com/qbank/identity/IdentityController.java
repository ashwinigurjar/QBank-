package com.qbank.identity;

import com.qbank.security.CustomerUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/identity")
@RequiredArgsConstructor
public class IdentityController {

    private final IdentityService identityService;

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getMe(@AuthenticationPrincipal CustomerUserDetails principal) {
        return ResponseEntity.ok(identityService.getMe(principal.getIdentityId()));
    }

    @PatchMapping("/me")
    public ResponseEntity<Map<String, Object>> updateMe(
            @AuthenticationPrincipal CustomerUserDetails principal,
            @Valid @RequestBody UpdateProfileRequest req) {
        return ResponseEntity.ok(identityService.updateMe(principal.getIdentityId(), req));
    }
}
