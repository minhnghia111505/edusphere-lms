package com.edusphere.lesson.repository;

import com.edusphere.lesson.entity.Lesson;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LessonRepository extends JpaRepository<Lesson, Long> {

    List<Lesson> findByCourseIdOrderByOrderNumberAsc(Long courseId);

    long countByCourseId(Long courseId);

    @Query("SELECT COALESCE(MAX(l.orderNumber), 0) FROM Lesson l WHERE l.course.id = :courseId")
    int findMaxOrderByCourseId(Long courseId);
}
