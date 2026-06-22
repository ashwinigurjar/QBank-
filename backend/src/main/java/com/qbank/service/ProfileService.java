package com.qbank.service;

import com.qbank.domain.Client;
import com.qbank.dto.profile.UpdatePinRequest;
import com.qbank.dto.profile.UpdateProfileRequest;
import com.qbank.exception.QBankException;
import com.qbank.repository.ClientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ClientRepository clientRepository;
    private final PasswordEncoder passwordEncoder;
    private final MinioService minioService;

    public Client getProfile(UUID clientId) {
        return clientRepository.findById(clientId)
            .orElseThrow(() -> new QBankException("Client not found", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public Client updateProfile(UUID clientId, UpdateProfileRequest request) {
        Client client = getProfile(clientId);

        if (request.getFirstName() != null) client.setFirstName(request.getFirstName());
        if (request.getLastName() != null) client.setLastName(request.getLastName());
        if (request.getPhone() != null) client.setPhone(request.getPhone());
        if (request.getAddress() != null) client.setAddress(request.getAddress());
        if (request.getCity() != null) client.setCity(request.getCity());
        if (request.getCountry() != null) client.setCountry(request.getCountry());
        if (request.getPostalCode() != null) client.setPostalCode(request.getPostalCode());
        if (request.getOccupation() != null) client.setOccupation(request.getOccupation());
        if (request.getEmploymentType() != null) client.setEmploymentType(request.getEmploymentType());
        if (request.getMaritalStatus() != null) client.setMaritalStatus(request.getMaritalStatus());

        return clientRepository.save(client);
    }

    @Transactional
    public Map<String, Object> uploadAvatar(UUID clientId, MultipartFile file) {
        if (file.isEmpty()) {
            throw new QBankException("File cannot be empty", HttpStatus.BAD_REQUEST);
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new QBankException("Only image files are allowed", HttpStatus.BAD_REQUEST);
        }

        Client client = getProfile(clientId);

        // Delete old avatar if exists
        if (client.getAvatarRef() != null) {
            minioService.deleteObject(client.getAvatarRef());
        }

        String avatarRef = minioService.uploadFile(file, "avatars/" + clientId);
        client.setAvatarRef(avatarRef);
        clientRepository.save(client);

        String url = minioService.getPresignedUrl(avatarRef);
        return Map.of("avatarUrl", url);
    }

    @Transactional
    public void updatePin(UUID clientId, UpdatePinRequest request) {
        Client client = getProfile(clientId);

        if (!passwordEncoder.matches(request.getCurrentPassword(), client.getPasswordHash())) {
            throw new QBankException("Current password is incorrect", HttpStatus.BAD_REQUEST);
        }

        client.setPinHash(passwordEncoder.encode(request.getPin()));
        clientRepository.save(client);
    }
}
