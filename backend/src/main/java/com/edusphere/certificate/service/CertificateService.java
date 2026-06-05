package com.edusphere.certificate.service;

import com.edusphere.auth.entity.User;
import com.edusphere.certificate.entity.Certificate;
import com.edusphere.certificate.repository.CertificateRepository;
import com.edusphere.common.service.CloudinaryService;
import com.edusphere.course.entity.Course;
import com.edusphere.course.entity.Enrollment;
import com.edusphere.course.repository.CourseRepository;
import com.edusphere.course.repository.EnrollmentRepository;
import com.edusphere.exception.BadRequestException;
import com.edusphere.exception.ResourceNotFoundException;
import com.itextpdf.io.font.constants.StandardFonts;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.font.PdfFont;
import com.itextpdf.kernel.font.PdfFontFactory;
import com.itextpdf.kernel.geom.PageSize;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Text;
import com.itextpdf.layout.properties.TextAlignment;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Certificate service — generates PDF certificates and uploads to Cloudinary.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CertificateService {

    private final CertificateRepository certificateRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final CloudinaryService cloudinaryService;

    // ===== Generate certificate =====

    @Transactional
    public Certificate generateCertificate(Long courseId, User student) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        // Check if already issued
        if (certificateRepository.existsByUserIdAndCourseId(student.getId(), courseId)) {
            return certificateRepository.findByUserIdAndCourseId(student.getId(), courseId).get();
        }

        // Check if student has completed the course (progress = 100)
        Enrollment enrollment = enrollmentRepository
                .findByUserIdAndCourseId(student.getId(), courseId)
                .orElseThrow(() -> new BadRequestException("You are not enrolled in this course"));

        if (enrollment.getProgress() < 100) {
            throw new BadRequestException(
                    "You need to complete 100% of the course to receive a certificate. " +
                    "Current progress: " + enrollment.getProgress() + "%");
        }

        // Generate PDF
        byte[] pdfBytes = generatePdf(student, course);

        // Upload to Cloudinary
        String publicId = "cert-" + student.getId() + "-" + courseId + "-" + System.currentTimeMillis();
        String pdfUrl = cloudinaryService.uploadBytes(pdfBytes, "certificates", publicId);

        // Save certificate
        Certificate certificate = Certificate.builder()
                .user(student)
                .course(course)
                .certificateUrl(pdfUrl)
                .build();

        Certificate saved = certificateRepository.save(certificate);
        log.info("Certificate generated for student {} course {}", student.getEmail(), courseId);
        return saved;
    }

    // ===== Get all certificates for a student =====

    public List<Certificate> getMyCertificates(Long userId) {
        return certificateRepository.findByUserId(userId);
    }

    // ===== Get single certificate =====

    public Certificate getCertificateById(Long id, Long userId) {
        Certificate cert = certificateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Certificate", id));
        if (!cert.getUser().getId().equals(userId)) {
            throw new BadRequestException("Certificate does not belong to you");
        }
        return cert;
    }

    // ===== PDF Generation with iText =====

    private byte[] generatePdf(User student, Course course) {
        try {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            PdfWriter writer = new PdfWriter(baos);
            PdfDocument pdfDoc = new PdfDocument(writer);
            Document document = new Document(pdfDoc, PageSize.A4.rotate()); // Landscape

            // Fonts
            PdfFont titleFont = PdfFontFactory.createFont(StandardFonts.TIMES_BOLD);
            PdfFont bodyFont  = PdfFontFactory.createFont(StandardFonts.TIMES_ROMAN);
            PdfFont nameFont  = PdfFontFactory.createFont(StandardFonts.HELVETICA_BOLD);

            // Colors
            DeviceRgb primaryColor = new DeviceRgb(99, 102, 241);   // Indigo #6366f1
            DeviceRgb goldColor    = new DeviceRgb(234, 179, 8);     // Yellow #eab308

            float margin = 50;
            document.setMargins(margin, margin, margin, margin);

            // ===== Background header bar =====
            // Title
            document.add(new Paragraph("CERTIFICATE OF COMPLETION")
                    .setFont(titleFont)
                    .setFontSize(28)
                    .setFontColor(primaryColor)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginTop(30)
                    .setMarginBottom(10));

            // Decorative line
            document.add(new Paragraph("──────────────────────────────────────────")
                    .setFont(bodyFont)
                    .setFontSize(14)
                    .setFontColor(goldColor)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(30));

            // Issued to
            document.add(new Paragraph("This is to certify that")
                    .setFont(bodyFont)
                    .setFontSize(16)
                    .setFontColor(ColorConstants.DARK_GRAY)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(10));

            // Student name
            document.add(new Paragraph(student.getFullName())
                    .setFont(nameFont)
                    .setFontSize(36)
                    .setFontColor(primaryColor)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(10));

            // Course name
            document.add(new Paragraph("has successfully completed the course")
                    .setFont(bodyFont)
                    .setFontSize(16)
                    .setFontColor(ColorConstants.DARK_GRAY)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(10));

            document.add(new Paragraph("\"" + course.getTitle() + "\"")
                    .setFont(nameFont)
                    .setFontSize(22)
                    .setFontColor(ColorConstants.BLACK)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(10));

            // Teacher
            document.add(new Paragraph("Instructor: " + course.getTeacher().getFullName())
                    .setFont(bodyFont)
                    .setFontSize(14)
                    .setFontColor(ColorConstants.GRAY)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(20));

            // Decorative line
            document.add(new Paragraph("──────────────────────────────────────────")
                    .setFont(bodyFont)
                    .setFontSize(14)
                    .setFontColor(goldColor)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(20));

            // Date
            String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("MMMM dd, yyyy"));
            document.add(new Paragraph("Issued on: " + date)
                    .setFont(bodyFont)
                    .setFontSize(13)
                    .setFontColor(ColorConstants.GRAY)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(5));

            // Footer
            document.add(new Paragraph("EduSphere — Learning Management System")
                    .setFont(bodyFont)
                    .setFontSize(11)
                    .setFontColor(primaryColor)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginTop(10));

            document.close();
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("PDF generation failed: {}", e.getMessage(), e);
            throw new BadRequestException("Failed to generate certificate PDF: " + e.getMessage());
        }
    }
}
