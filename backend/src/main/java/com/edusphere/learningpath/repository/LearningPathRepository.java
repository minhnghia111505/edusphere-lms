package com.edusphere.learningpath.repository;

import com.edusphere.learningpath.entity.LearningPath;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LearningPathRepository extends JpaRepository<LearningPath, Long> {

    /** Tất cả lộ trình đã publish (trang khám phá public). */
    List<LearningPath> findByIsPublishedTrueOrderByCreatedAtDesc();

    /** Lộ trình do một teacher/admin tạo ra (trang quản lý). */
    List<LearningPath> findByCreatorIdOrderByCreatedAtDesc(Long creatorId);
}
