package com.qbank.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiService {

    private final ObjectMapper objectMapper;

    @Value("${app.anthropic.api-key}")
    private String apiKey;

    @Value("${app.anthropic.api-url}")
    private String apiUrl;

    @Value("${app.anthropic.model}")
    private String model;

    @Value("${app.use-mock-ai:true}")
    private boolean useMockAi;

    public Map<String, Object> parseKycDocument(String documentBase64, String selfieBase64) {
        if (useMockAi) {
            return MockAiResponses.kycParsedData();
        }
        String prompt = "Extract from this ID document: firstName, lastName, dateOfBirth (YYYY-MM-DD), "
            + "addressLine1, city, postcode, country. Then compare the selfie to the document photo "
            + "and return selfieMatchScore (0.0-1.0). Return as JSON only.";
        String response = callClaude(prompt, documentBase64, selfieBase64);
        return parseJsonResponse(response);
    }

    public Map<String, Object> extractPaymentReference(String documentBase64) {
        if (useMockAi) {
            return MockAiResponses.paymentReference();
        }
        String prompt = "Extract the payment reference or invoice number from this document. "
            + "Return JSON with fields: extractedReference (string), confidence (0.0-1.0).";
        String response = callClaude(prompt, documentBase64, null);
        return parseJsonResponse(response);
    }

    public String categoriseTransaction(String description, String amount) {
        if (useMockAi) {
            return MockAiResponses.randomCategory();
        }
        String prompt = "Classify this transaction into one of: Groceries, Transport, Dining, Shopping, Bills, "
            + "Entertainment, Healthcare, International, Other. Transaction: " + description
            + ", amount: " + amount + ". Return just the category name.";
        return callClaude(prompt, null, null).trim();
    }

    public Map<String, Object> generateInsights(List<Map<String, Object>> transactions) {
        if (useMockAi) {
            return MockAiResponses.insights();
        }
        String prompt = "Analyze these banking transactions and provide: spending breakdown by category (percentages), "
            + "budget alerts, FX opportunities, cash flow summary, 3 recommendations, "
            + "and an aria_nudge (≤120 chars, friendly financial tip). "
            + "Transactions: " + transactions.toString()
            + ". Return structured JSON.";
        String response = callClaude(prompt, null, null);
        return parseJsonResponse(response);
    }

    private String callClaude(String prompt, String imageBase64, String selfieBase64) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("x-api-key", apiKey);
            headers.set("anthropic-version", "2023-06-01");

            List<Map<String, Object>> content = new ArrayList<>();
            if (imageBase64 != null) {
                content.add(Map.of(
                    "type", "image",
                    "source", Map.of(
                        "type", "base64",
                        "media_type", "image/jpeg",
                        "data", imageBase64
                    )
                ));
            }
            if (selfieBase64 != null) {
                content.add(Map.of(
                    "type", "image",
                    "source", Map.of(
                        "type", "base64",
                        "media_type", "image/jpeg",
                        "data", selfieBase64
                    )
                ));
            }
            content.add(Map.of("type", "text", "text", prompt));

            Map<String, Object> requestBody = Map.of(
                "model", model,
                "max_tokens", 1024,
                "messages", List.of(Map.of("role", "user", "content", content))
            );

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(apiUrl, entity, Map.class);

            if (response != null && response.containsKey("content")) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> contents = (List<Map<String, Object>>) response.get("content");
                if (!contents.isEmpty()) {
                    return (String) contents.get(0).get("text");
                }
            }
        } catch (Exception e) {
            log.error("Error calling Claude API: {}", e.getMessage());
        }
        return "{}";
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> parseJsonResponse(String response) {
        try {
            return objectMapper.readValue(response, Map.class);
        } catch (Exception e) {
            log.warn("Failed to parse AI response as JSON: {}", e.getMessage());
            return Map.of();
        }
    }
}
