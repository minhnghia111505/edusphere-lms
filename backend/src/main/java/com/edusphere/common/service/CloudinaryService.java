package com.edusphere.common.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.edusphere.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Cloudinary upload service — handles images, videos, and PDF uploads.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CloudinaryService {

    private final Cloudinary cloudinary;

    private static final List<String> ALLOWED_IMAGE_TYPES =
            Arrays.asList("image/jpeg", "image/png", "image/webp", "image/gif");
    private static final List<String> ALLOWED_VIDEO_TYPES =
            Arrays.asList("video/mp4", "video/webm", "video/ogg");
    private static final List<String> ALLOWED_PDF_TYPES =
            List.of("application/pdf");

    private static final long MAX_IMAGE_SIZE = 5 * 1024 * 1024;   // 5 MB
    private static final long MAX_VIDEO_SIZE = 500 * 1024 * 1024; // 500 MB
    private static final long MAX_PDF_SIZE   = 50 * 1024 * 1024;  // 50 MB

    // ===== Upload image (thumbnail, avatar) =====

    public String uploadImage(MultipartFile file, String folder) {
        validateFile(file, ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE, "image");
        return upload(file, folder, "image");
    }

    // ===== Upload video (lesson video) =====

    public String uploadVideo(MultipartFile file, String folder) {
        validateFile(file, ALLOWED_VIDEO_TYPES, MAX_VIDEO_SIZE, "video");
        return upload(file, folder, "video");
    }

    // ===== Upload PDF (lesson PDF) =====

    public String uploadPdf(MultipartFile file, String folder) {
        validateFile(file, ALLOWED_PDF_TYPES, MAX_PDF_SIZE, "PDF");
        return upload(file, folder, "raw");  // Cloudinary "raw" resource type for non-media
    }

    // ===== Upload raw bytes (e.g. generated PDF certificate) =====

    public String uploadBytes(byte[] bytes, String folder, String publicId) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> result = cloudinary.uploader().upload(bytes, ObjectUtils.asMap(
                    "folder", "edusphere/" + folder,
                    "public_id", publicId,
                    "resource_type", "raw",
                    "format", "pdf"
            ));
            String url = (String) result.get("secure_url");
            log.info("Uploaded bytes to Cloudinary: {}", url);
            return url;
        } catch (IOException e) {
            log.error("Cloudinary upload failed: {}", e.getMessage());
            throw new BadRequestException("Failed to upload file: " + e.getMessage());
        }
    }

    // ===== Delete file =====

    public void deleteFile(String publicId, String resourceType) {
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.asMap(
                    "resource_type", resourceType
            ));
            log.info("Deleted from Cloudinary: {}", publicId);
        } catch (IOException e) {
            log.warn("Failed to delete from Cloudinary: {}", e.getMessage());
        }
    }

    // ===== Extract public ID from URL =====

    public String extractPublicId(String url) {
        if (url == null || url.isBlank()) return null;
        // e.g. https://res.cloudinary.com/cloud/image/upload/v123/edusphere/folder/file.jpg
        String[] parts = url.split("/upload/");
        if (parts.length < 2) return null;
        String path = parts[1];
        // Remove version prefix if present (v1234567/)
        if (path.matches("v\\d+/.*")) {
            path = path.substring(path.indexOf('/') + 1);
        }
        // Remove extension
        int dotIndex = path.lastIndexOf('.');
        return dotIndex != -1 ? path.substring(0, dotIndex) : path;
    }

    // ===== Private helpers =====

    private String upload(MultipartFile file, String folder, String resourceType) {
        try {
            String publicId = UUID.randomUUID().toString();
            @SuppressWarnings("unchecked")
            Map<String, Object> result = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "folder", "edusphere/" + folder,
                            "public_id", publicId,
                            "resource_type", resourceType,
                            "use_filename", false,
                            "unique_filename", true,
                            "overwrite", false
                    )
            );
            String url = (String) result.get("secure_url");
            log.info("Uploaded to Cloudinary [{}]: {}", resourceType, url);
            return url;
        } catch (IOException e) {
            log.error("Cloudinary upload error: {}", e.getMessage());
            throw new BadRequestException("Failed to upload file: " + e.getMessage());
        }
    }

    private void validateFile(MultipartFile file, List<String> allowedTypes,
                               long maxSize, String label) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File is empty or missing");
        }
        if (!allowedTypes.contains(file.getContentType())) {
            throw new BadRequestException("Invalid " + label + " type. Allowed: " + allowedTypes);
        }
        if (file.getSize() > maxSize) {
            throw new BadRequestException(
                    label + " file is too large. Max size: " + (maxSize / 1024 / 1024) + "MB");
        }
    }
}
