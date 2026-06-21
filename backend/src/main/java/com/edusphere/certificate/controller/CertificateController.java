package com.edusphere.certificate.controller;

import com.edusphere.auth.entity.User;
import com.edusphere.certificate.dto.CertificateResponse;
import com.edusphere.certificate.entity.Certificate;
import com.edusphere.certificate.service.CertificateService;
import com.edusphere.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/certificates")
@RequiredArgsConstructor
@Tag(name = "Certificates", description = "Certificate generation and management")
public class CertificateController {

    private final CertificateService certificateService;

    // POST /api/certificates/generate/{courseId}
    @PostMapping("/generate/{courseId}")
    @Operation(summary = "Generate certificate PDF for a completed course")
    public ResponseEntity<ApiResponse<CertificateResponse>> generateCertificate(
            @PathVariable Long courseId,
            @AuthenticationPrincipal User currentUser) {

        Certificate cert = certificateService.generateCertificate(courseId, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("Certificate generated successfully", CertificateResponse.fromEntity(cert)));
    }

    // GET /api/certificates/my
    @GetMapping("/my")
    @Operation(summary = "Get all my certificates")
    public ResponseEntity<ApiResponse<List<CertificateResponse>>> getMyCertificates(
            @AuthenticationPrincipal User currentUser) {

        List<CertificateResponse> certs = certificateService.getMyCertificates(currentUser.getId())
                .stream()
                .map(CertificateResponse::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(certs));
    }

    // GET /api/certificates/{id}
    @GetMapping("/{id}")
    @Operation(summary = "Get a specific certificate")
    public ResponseEntity<ApiResponse<CertificateResponse>> getCertificate(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        Certificate cert = certificateService.getCertificateById(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.success(CertificateResponse.fromEntity(cert)));
    }
}
