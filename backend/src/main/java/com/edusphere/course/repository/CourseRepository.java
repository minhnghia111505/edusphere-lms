package com.edusphere.course.repository;

import com.edusphere.course.entity.Course;
import com.edusphere.course.enums.CourseStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {

    // Search published courses by keyword
    @Query("""
            SELECT c FROM Course c
            WHERE c.status = :status
              AND (:keyword IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:categoryId IS NULL OR c.category.id = :categoryId)
            """)
    Page<Course> findByStatusAndKeyword(CourseStatus status, String keyword,
                                        Long categoryId, Pageable pageable);

    // Get all courses by a specific teacher
    Page<Course> findByTeacherId(Long teacherId, Pageable pageable);

    // All courses by teacher (no pagination) — for stats
    List<Course> findByTeacherId(Long teacherId);

    // Count courses by teacher
    long countByTeacherId(Long teacherId);

    // Count by teacher + status
    long countByTeacherIdAndStatus(Long teacherId, CourseStatus status);

    // Count by status
    long countByStatus(CourseStatus status);

    // Total enrollment count across all courses of a teacher
    @Query("SELECT COALESCE(SUM(e.id), 0) FROM Enrollment e WHERE e.course.teacher.id = :teacherId")
    long countTotalEnrollmentsByTeacherId(@Param("teacherId") Long teacherId);

    // 5 most recently created courses (for admin dashboard)
    List<Course> findTop5ByOrderByCreatedAtDesc();
}

