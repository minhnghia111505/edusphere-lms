package com.edusphere.learningpath.repository;

import com.edusphere.learningpath.entity.LearningPathCourse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LearningPathCourseRepository extends JpaRepository<LearningPathCourse, Long> {

    List<LearningPathCourse> findByLearningPathIdOrderByOrderNumberAsc(Long pathId);

    Optional<LearningPathCourse> findByLearningPathIdAndCourseId(Long pathId, Long courseId);

    boolean existsByLearningPathIdAndCourseId(Long pathId, Long courseId);

    @Modifying
    @Query("DELETE FROM LearningPathCourse lpc WHERE lpc.learningPath.id = :pathId AND lpc.course.id = :courseId")
    void deleteByLearningPathIdAndCourseId(@Param("pathId") Long pathId, @Param("courseId") Long courseId);

    @Query("SELECT MAX(lpc.orderNumber) FROM LearningPathCourse lpc WHERE lpc.learningPath.id = :pathId")
    Integer findMaxOrderByPathId(@Param("pathId") Long pathId);
}
