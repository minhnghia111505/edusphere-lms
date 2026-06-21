package com.edusphere.certificate.repository;

import com.edusphere.certificate.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, Long> {

    @Query("SELECT c FROM Certificate c JOIN FETCH c.user JOIN FETCH c.course cr JOIN FETCH cr.teacher WHERE c.user.id = :userId AND c.course.id = :courseId")
    Optional<Certificate> findByUserIdAndCourseId(@Param("userId") Long userId, @Param("courseId") Long courseId);

    @Query("SELECT c FROM Certificate c JOIN FETCH c.user JOIN FETCH c.course cr JOIN FETCH cr.teacher WHERE c.user.id = :userId ORDER BY c.issuedAt DESC")
    List<Certificate> findByUserId(@Param("userId") Long userId);

    boolean existsByUserIdAndCourseId(Long userId, Long courseId);
}
