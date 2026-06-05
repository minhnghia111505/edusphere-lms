package com.edusphere.lesson.service;

import com.edusphere.auth.entity.User;
import com.edusphere.auth.enums.Role;
import com.edusphere.course.entity.Course;
import com.edusphere.course.entity.Enrollment;
import com.edusphere.course.repository.CourseRepository;
import com.edusphere.course.repository.EnrollmentRepository;
import com.edusphere.exception.BadRequestException;
import com.edusphere.exception.ForbiddenException;
import com.edusphere.exception.ResourceNotFoundException;
import com.edusphere.lesson.dto.request.LessonRequest;
import com.edusphere.lesson.dto.response.LessonResponse;
import com.edusphere.lesson.entity.Lesson;
import com.edusphere.lesson.entity.LessonProgress;
import com.edusphere.lesson.repository.LessonProgressRepository;
import com.edusphere.lesson.repository.LessonRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Lesson service — manage lessons and track student progress.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class LessonService {

    private final LessonRepository lessonRepository;
    private final LessonProgressRepository progressRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    // ===== List lessons by course =====

    public List<LessonResponse> getLessonsByCourse(Long courseId, User currentUser) {
        List<Lesson> lessons = lessonRepository.findByCourseIdOrderByOrderNumberAsc(courseId);

        return lessons.stream().map(lesson -> {
            // Only return progress data if user is enrolled
            if (currentUser != null) {
                Optional<LessonProgress> progress =
                        progressRepository.findByUserIdAndLessonId(currentUser.getId(), lesson.getId());
                return progress.map(p ->
                        LessonResponse.fromEntity(lesson, p.getIsCompleted(), p.getWatchedSeconds()))
                        .orElse(LessonResponse.fromEntity(lesson, false, 0));
            }
            return LessonResponse.fromEntity(lesson, false, 0);
        }).toList();
    }

    // ===== Get single lesson =====

    public LessonResponse getLessonById(Long lessonId, User currentUser) {
        Lesson lesson = findLessonById(lessonId);
        checkLessonAccess(lesson, currentUser);

        Optional<LessonProgress> progress =
                progressRepository.findByUserIdAndLessonId(currentUser.getId(), lessonId);

        return progress.map(p -> LessonResponse.fromEntity(lesson, p.getIsCompleted(), p.getWatchedSeconds()))
                .orElse(LessonResponse.fromEntity(lesson, false, 0));
    }

    // ===== Create lesson =====

    @Transactional
    public LessonResponse createLesson(Long courseId, LessonRequest request, User teacher) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        checkCourseOwnership(course, teacher);

        int nextOrder = lessonRepository.findMaxOrderByCourseId(courseId) + 1;

        Lesson lesson = Lesson.builder()
                .course(course)
                .title(request.getTitle())
                .description(request.getDescription())
                .contentType(request.getContentType())
                .videoUrl(request.getVideoUrl())
                .pdfUrl(request.getPdfUrl())
                .textContent(request.getTextContent())
                .duration(request.getDuration() != null ? request.getDuration() : 0)
                .orderNumber(request.getOrderNumber() != null ? request.getOrderNumber() : nextOrder)
                .isFree(request.getIsFree() != null ? request.getIsFree() : false)
                .build();

        Lesson saved = lessonRepository.save(lesson);
        log.info("Lesson created: {} in course: {}", saved.getId(), courseId);
        return LessonResponse.fromEntity(saved, false, 0);
    }

    // ===== Update lesson =====

    @Transactional
    public LessonResponse updateLesson(Long lessonId, LessonRequest request, User teacher) {
        Lesson lesson = findLessonById(lessonId);
        checkCourseOwnership(lesson.getCourse(), teacher);

        if (request.getTitle() != null)       lesson.setTitle(request.getTitle());
        if (request.getDescription() != null) lesson.setDescription(request.getDescription());
        if (request.getContentType() != null) lesson.setContentType(request.getContentType());
        if (request.getVideoUrl() != null)    lesson.setVideoUrl(request.getVideoUrl());
        if (request.getPdfUrl() != null)      lesson.setPdfUrl(request.getPdfUrl());
        if (request.getTextContent() != null) lesson.setTextContent(request.getTextContent());
        if (request.getDuration() != null)    lesson.setDuration(request.getDuration());
        if (request.getOrderNumber() != null) lesson.setOrderNumber(request.getOrderNumber());
        if (request.getIsFree() != null)      lesson.setIsFree(request.getIsFree());

        Lesson saved = lessonRepository.save(lesson);
        return LessonResponse.fromEntity(saved, false, 0);
    }

    // ===== Delete lesson =====

    @Transactional
    public void deleteLesson(Long lessonId, User teacher) {
        Lesson lesson = findLessonById(lessonId);
        checkCourseOwnership(lesson.getCourse(), teacher);
        lessonRepository.delete(lesson);
        log.info("Lesson deleted: {}", lessonId);
    }

    // ===== Update progress =====

    @Transactional
    public void updateProgress(Long lessonId, User student, int watchedSeconds) {
        Lesson lesson = findLessonById(lessonId);

        // Check enrollment
        if (!enrollmentRepository.existsByUserIdAndCourseId(student.getId(), lesson.getCourse().getId())) {
            throw new ForbiddenException("You are not enrolled in this course");
        }

        LessonProgress progress = progressRepository
                .findByUserIdAndLessonId(student.getId(), lessonId)
                .orElse(LessonProgress.builder()
                        .user(student)
                        .lesson(lesson)
                        .build());

        progress.setWatchedSeconds(Math.max(progress.getWatchedSeconds(), watchedSeconds));

        // Mark completed if watched >= 90% of duration
        if (lesson.getDuration() > 0 && watchedSeconds >= lesson.getDuration() * 0.9) {
            if (!progress.getIsCompleted()) {
                progress.setIsCompleted(true);
                progress.setCompletedAt(LocalDateTime.now());
                log.info("Lesson {} completed by student {}", lessonId, student.getEmail());
            }
        }

        progressRepository.save(progress);

        // Update course overall progress
        updateCourseProgress(lesson.getCourse().getId(), student);
    }

    // ===== Private helpers =====

    private void updateCourseProgress(Long courseId, User student) {
        long totalLessons = lessonRepository.countByCourseId(courseId);
        if (totalLessons == 0) return;

        long completedLessons = progressRepository
                .countByUserIdAndLessonCourseIdAndIsCompletedTrue(student.getId(), courseId);

        int progressPercent = (int) ((completedLessons * 100) / totalLessons);

        enrollmentRepository.findByUserIdAndCourseId(student.getId(), courseId)
                .ifPresent(enrollment -> {
                    enrollment.setProgress(progressPercent);
                    if (progressPercent >= 100 && enrollment.getCompletedAt() == null) {
                        enrollment.setCompletedAt(LocalDateTime.now());
                    }
                    enrollmentRepository.save(enrollment);
                });
    }

    private Lesson findLessonById(Long id) {
        return lessonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lesson", id));
    }

    private void checkLessonAccess(Lesson lesson, User user) {
        if (lesson.getIsFree()) return;  // Free lesson = accessible to all
        if (user.getRole() == Role.ADMIN || user.getRole() == Role.TEACHER) return;
        if (!enrollmentRepository.existsByUserIdAndCourseId(user.getId(), lesson.getCourse().getId())) {
            throw new ForbiddenException("Please enroll in this course to access this lesson");
        }
    }

    private void checkCourseOwnership(Course course, User user) {
        boolean isAdmin = user.getRole() == Role.ADMIN;
        boolean isOwner = course.getTeacher().getId().equals(user.getId());
        if (!isAdmin && !isOwner) {
            throw new ForbiddenException("You don't have permission to modify this lesson");
        }
    }
}
