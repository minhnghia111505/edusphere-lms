package com.edusphere.certificate.entity;

import com.edusphere.auth.entity.User;
import com.edusphere.course.entity.Course;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity @Table(name = "certificates",
    uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "course_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Certificate {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(name = "certificate_url", length = 500)
    private String certificateUrl;

    @Column(name = "issued_at", updatable = false)
    private LocalDateTime issuedAt;

    @PrePersist protected void onCreate() { issuedAt = LocalDateTime.now(); }
}
