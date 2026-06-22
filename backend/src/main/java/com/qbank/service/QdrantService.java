package com.qbank.service;

import io.qdrant.client.QdrantClient;
import io.qdrant.client.grpc.Collections;
import io.qdrant.client.grpc.Points;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutionException;

@Service
@RequiredArgsConstructor
@Slf4j
public class QdrantService {

    private final QdrantClient qdrantClient;

    @Value("${app.use-mock-ai:true}")
    private boolean useMockAi;

    public void ensureCollection(String collectionName, int vectorSize) {
        if (useMockAi) return;
        try {
            qdrantClient.createCollectionAsync(collectionName,
                Collections.VectorParams.newBuilder()
                    .setSize(vectorSize)
                    .setDistance(Collections.Distance.Cosine)
                    .build()
            ).get();
        } catch (Exception e) {
            log.debug("Collection {} may already exist: {}", collectionName, e.getMessage());
        }
    }

    public void upsertDocumentEmbedding(String collectionName, UUID id, List<Float> vector,
                                         Map<String, Object> payload) {
        if (useMockAi) return;
        try {
            Points.PointId pointId = Points.PointId.newBuilder()
                .setUuid(id.toString())
                .build();

            Points.Vectors vectors = Points.Vectors.newBuilder()
                .setVector(Points.Vector.newBuilder().addAllData(vector).build())
                .build();

            Points.PointStruct point = Points.PointStruct.newBuilder()
                .setId(pointId)
                .setVectors(vectors)
                .build();

            qdrantClient.upsertAsync(collectionName,
                List.of(point)).get();

            log.debug("Upserted vector to collection {} for id {}", collectionName, id);
        } catch (InterruptedException | ExecutionException e) {
            log.error("Failed to upsert to Qdrant: {}", e.getMessage());
            Thread.currentThread().interrupt();
        }
    }

    public List<Points.ScoredPoint> search(String collectionName, List<Float> vector, int topK) {
        if (useMockAi) return List.of();
        try {
            Points.SearchPoints searchRequest = Points.SearchPoints.newBuilder()
                .setCollectionName(collectionName)
                .addAllVector(vector)
                .setLimit(topK)
                .build();
            return qdrantClient.searchAsync(searchRequest).get();
        } catch (InterruptedException | ExecutionException e) {
            log.error("Failed to search Qdrant: {}", e.getMessage());
            Thread.currentThread().interrupt();
            return List.of();
        }
    }
}
