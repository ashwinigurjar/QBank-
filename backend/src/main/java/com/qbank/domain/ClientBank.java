package com.qbank.domain;

import io.hypersistence.utils.hibernate.type.json.JsonType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Type;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "client_banks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClientBank {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "legal_name", nullable = false, length = 255)
    private String legalName;

    @Column(name = "display_name", nullable = false, length = 255)
    private String displayName;

    @Column(name = "jurisdiction", nullable = false, length = 100)
    private String jurisdiction;

    @Column(name = "base_currency", nullable = false, length = 3)
    private String baseCurrency;

    @Column(name = "supported_currencies", nullable = false, columnDefinition = "text[]")
    private List<String> supportedCurrencies;

    @Column(name = "enabled_rails", nullable = false, columnDefinition = "text[]")
    private List<String> enabledRails;

    @Type(JsonType.class)
    @Column(name = "branding", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> branding;

    @Column(name = "status", nullable = false, length = 20)
    private String status;
}
