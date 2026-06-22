package com.qbank.repository;

import com.qbank.domain.AdminUser;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface AdminUserRepository extends JpaRepository<AdminUser, UUID> {

    Optional<AdminUser> findByClientIdAndEmail(UUID clientId, String email);

    Optional<AdminUser> findByIdAndClientId(UUID id, UUID clientId);

    Page<AdminUser> findByClientId(UUID clientId, Pageable pageable);

    // Native query bypasses Hibernate @Filter annotations (used in JwtAuthFilter where tenant filter may be active)
    @Query(value = "SELECT * FROM admin_users WHERE id = :id LIMIT 1", nativeQuery = true)
    Optional<AdminUser> findByIdNative(@Param("id") UUID id);
}
