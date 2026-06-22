package com.qbank.service;

import com.qbank.exception.QBankException;
import io.minio.*;
import io.minio.errors.MinioException;
import io.minio.http.Method;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class MinioService {

    private final MinioClient minioClient;

    @Value("${minio.bucket}")
    private String bucket;

    public String uploadFile(MultipartFile file, String folder) {
        try {
            ensureBucketExists();
            String objectName = folder + "/" + UUID.randomUUID() + "-" + file.getOriginalFilename();
            minioClient.putObject(PutObjectArgs.builder()
                .bucket(bucket)
                .object(objectName)
                .stream(file.getInputStream(), file.getSize(), -1)
                .contentType(file.getContentType())
                .build());
            return objectName;
        } catch (Exception e) {
            log.error("Failed to upload file to MinIO", e);
            throw new QBankException("File upload failed", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    public String getPresignedUrl(String objectName) {
        try {
            return minioClient.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder()
                .bucket(bucket)
                .object(objectName)
                .method(Method.GET)
                .expiry(1, TimeUnit.HOURS)
                .build());
        } catch (Exception e) {
            log.error("Failed to generate presigned URL", e);
            throw new QBankException("Failed to generate download URL", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    public InputStream downloadObject(String objectName) {
        try {
            return minioClient.getObject(GetObjectArgs.builder()
                .bucket(bucket)
                .object(objectName)
                .build());
        } catch (Exception e) {
            log.error("Failed to download object from MinIO", e);
            throw new QBankException("File download failed", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    public byte[] getObjectBytes(String objectName) {
        try {
            return minioClient.getObject(GetObjectArgs.builder()
                .bucket(bucket)
                .object(objectName)
                .build()).readAllBytes();
        } catch (Exception e) {
            log.error("Failed to read object bytes from MinIO", e);
            throw new QBankException("File read failed", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    public String uploadBytes(String objectName, byte[] content, String contentType) {
        try {
            ensureBucketExists();
            minioClient.putObject(PutObjectArgs.builder()
                .bucket(bucket)
                .object(objectName)
                .stream(new ByteArrayInputStream(content), content.length, -1)
                .contentType(contentType)
                .build());
            return objectName;
        } catch (Exception e) {
            log.error("Failed to upload bytes to MinIO", e);
            throw new QBankException("File upload failed", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    public void deleteObject(String objectName) {
        try {
            minioClient.removeObject(RemoveObjectArgs.builder()
                .bucket(bucket)
                .object(objectName)
                .build());
        } catch (Exception e) {
            log.error("Failed to delete object from MinIO", e);
        }
    }

    private void ensureBucketExists() throws Exception {
        boolean exists = minioClient.bucketExists(BucketExistsArgs.builder().bucket(bucket).build());
        if (!exists) {
            minioClient.makeBucket(MakeBucketArgs.builder().bucket(bucket).build());
        }
    }
}
