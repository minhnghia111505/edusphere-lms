package com.edusphere.certificate.dto;

import com.edusphere.certificate.entity.Certificate;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * Safe DTO for Certificate — avoids Hibernate lazy-load serialization errors.
 */
@Getter
@Builder
public class CertificateResponse {

    private Long id;
    private Long userId;
    private String studentName;
    private Long courseId;
    private String courseTitle;
    private String courseThumbnail;
    private String instructorName;
    private String certificateUrl;
    private LocalDateTime issuedAt;

    public static CertificateResponse fromEntity(Certificate cert) {
        return CertificateResponse.builder()
                .id(cert.getId())
                .userId(cert.getUser() != null ? cert.getUser().getId() : null)
                .studentName(cert.getUser() != null ? cert.getUser().getFullName() : null)
                .courseId(cert.getCourse() != null ? cert.getCourse().getId() : null)
                .courseTitle(cert.getCourse() != null ? cert.getCourse().getTitle() : null)
                .courseThumbnail(cert.getCourse() != null ? cert.getCourse().getThumbnailUrl() : null)
                .instructorName(cert.getCourse() != null && cert.getCourse().getTeacher() != null
                        ? cert.getCourse().getTeacher().getFullName() : null)
                .certificateUrl(cert.getCertificateUrl())
                .issuedAt(cert.getIssuedAt())
                .build();
    }
}
