package com.qbank.repository;

import com.qbank.domain.KycDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface KycDocumentRepository extends JpaRepository<KycDocument, UUID> {
    List<KycDocument> findByClientId(UUID clientId);
    List<KycDocument> findByIdentityId(UUID identityId);
    List<KycDocument> findByClientIdAndIdentityId(UUID clientId, UUID identityId);
    Optional<KycDocument> findByIdAndClientId(UUID id, UUID clientId);
    Optional<KycDocument> findByIdAndIdentityId(UUID id, UUID identityId);
    List<KycDocument> findByStatus(String status);
    long countByStatus(String status);
}
