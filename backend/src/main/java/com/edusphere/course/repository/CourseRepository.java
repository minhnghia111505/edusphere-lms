package com.edusphere.course.repository;

import com.edusphere.course.entity.Course;
import com.edusphere.course.enums.CourseStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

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

    // Count courses by teacher
    long countByTeacherId(Long teacherId);

    // Count by status
    long countByStatus(CourseStatus status);
}
