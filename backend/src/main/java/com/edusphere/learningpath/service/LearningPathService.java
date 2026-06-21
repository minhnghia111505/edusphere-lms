package com.edusphere.learningpath.service;

import com.edusphere.auth.entity.User;
import com.edusphere.auth.enums.Role;
import com.edusphere.course.entity.Course;
import com.edusphere.course.entity.Enrollment;
import com.edusphere.course.repository.CourseRepository;
import com.edusphere.course.repository.EnrollmentRepository;
import com.edusphere.exception.BadRequestException;
import com.edusphere.exception.ForbiddenException;
import com.edusphere.exception.ResourceNotFoundException;
import com.edusphere.learningpath.dto.LearningPathRequest;
import com.edusphere.learningpath.dto.LearningPathResponse;
import com.edusphere.learningpath.entity.LearningPath;
import com.edusphere.learningpath.entity.LearningPathCourse;
import com.edusphere.learningpath.repository.LearningPathCourseRepository;
import com.edusphere.learningpath.repository.LearningPathRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * Business logic cho Learning Path.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class LearningPathService {

    private final LearningPathRepository pathRepository;
    private final LearningPathCourseRepository pathCourseRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;

    // ===== Public: Danh sách tất cả paths đã publish =====

    public List<LearningPathResponse> getAllPublished(User currentUser) {
        List<LearningPath> paths = pathRepository.findByIsPublishedTrueOrderByCreatedAtDesc();
        return paths.stream()
                .map(path -> buildResponse(path, currentUser))
                .toList();
    }

    // ===== Student: Lấy các paths mà student đã enroll =====

    public List<LearningPathResponse> getMyEnrolledPaths(User student) {
        List<LearningPath> all = pathRepository.findByIsPublishedTrueOrderByCreatedAtDesc();
        return all.stream()
                .filter(path -> isStudentEnrolledInPath(path, student))
                .map(path -> buildResponse(path, student))
                .toList();
    }

    // ===== Teacher/Admin: Lấy paths mình tạo =====

    public List<LearningPathResponse> getMyCreatedPaths(User creator) {
        return pathRepository.findByCreatorIdOrderByCreatedAtDesc(creator.getId())
                .stream()
                .map(path -> buildResponse(path, creator))
                .toList();
    }

    // ===== Chi tiết một path =====

    public LearningPathResponse getById(Long id, User currentUser) {
        LearningPath path = findById(id);
        if (!path.getIsPublished() && !isOwnerOrAdmin(path, currentUser)) {
            throw new ForbiddenException("Lộ trình này chưa được công khai");
        }
        return buildResponse(path, currentUser);
    }

    // ===== Tạo path mới =====

    @Transactional
    public LearningPathResponse create(LearningPathRequest request, User creator) {
        LearningPath path = LearningPath.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .thumbnailUrl(request.getThumbnailUrl())
                .creator(creator)
                .isPublished(request.getIsPublished() != null && request.getIsPublished())
                .build();

        LearningPath saved = pathRepository.save(path);

        // Thêm các khóa học nếu có
        if (request.getCourseIds() != null && !request.getCourseIds().isEmpty()) {
            for (int i = 0; i < request.getCourseIds().size(); i++) {
                Long courseId = request.getCourseIds().get(i);
                Course course = courseRepository.findById(courseId)
                        .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));
                LearningPathCourse lpc = LearningPathCourse.builder()
                        .learningPath(saved)
                        .course(course)
                        .orderNumber(i + 1)
                        .build();
                pathCourseRepository.save(lpc);
            }
        }

        // Reload để có courses
        LearningPath reloaded = findById(saved.getId());
        log.info("Learning path created: {} by {}", saved.getId(), creator.getEmail());
        return buildResponse(reloaded, creator);
    }

    // ===== Cập nhật path =====

    @Transactional
    public LearningPathResponse update(Long id, LearningPathRequest request, User user) {
        LearningPath path = findById(id);
        checkOwnership(path, user);

        if (request.getTitle() != null)        path.setTitle(request.getTitle());
        if (request.getDescription() != null)  path.setDescription(request.getDescription());
        if (request.getThumbnailUrl() != null) path.setThumbnailUrl(request.getThumbnailUrl());
        if (request.getIsPublished() != null)  path.setIsPublished(request.getIsPublished());

        pathRepository.save(path);
        return buildResponse(findById(id), user);
    }

    // ===== Xóa path =====

    @Transactional
    public void delete(Long id, User user) {
        LearningPath path = findById(id);
        checkOwnership(path, user);
        pathRepository.delete(path);
        log.info("Learning path deleted: {} by {}", id, user.getEmail());
    }

    // ===== Thêm khóa học vào path =====

    @Transactional
    public LearningPathResponse addCourse(Long pathId, Long courseId, User user) {
        LearningPath path = findById(pathId);
        checkOwnership(path, user);

        if (pathCourseRepository.existsByLearningPathIdAndCourseId(pathId, courseId)) {
            throw new BadRequestException("Khóa học này đã có trong lộ trình");
        }

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        Integer maxOrder = pathCourseRepository.findMaxOrderByPathId(pathId);
        int nextOrder = (maxOrder == null ? 0 : maxOrder) + 1;

        LearningPathCourse lpc = LearningPathCourse.builder()
                .learningPath(path)
                .course(course)
                .orderNumber(nextOrder)
                .build();
        pathCourseRepository.save(lpc);

        return buildResponse(findById(pathId), user);
    }

    // ===== Xóa khóa học khỏi path =====

    @Transactional
    public LearningPathResponse removeCourse(Long pathId, Long courseId, User user) {
        LearningPath path = findById(pathId);
        checkOwnership(path, user);

        if (!pathCourseRepository.existsByLearningPathIdAndCourseId(pathId, courseId)) {
            throw new BadRequestException("Khóa học này không có trong lộ trình");
        }
        pathCourseRepository.deleteByLearningPathIdAndCourseId(pathId, courseId);
        return buildResponse(findById(pathId), user);
    }

    // ===== Sắp xếp lại thứ tự các khóa học =====

    @Transactional
    public LearningPathResponse reorderCourses(Long pathId, List<Long> orderedCourseIds, User user) {
        LearningPath path = findById(pathId);
        checkOwnership(path, user);

        for (int i = 0; i < orderedCourseIds.size(); i++) {
            Long courseId = orderedCourseIds.get(i);
            pathCourseRepository.findByLearningPathIdAndCourseId(pathId, courseId)
                    .ifPresent(lpc -> {
                        lpc.setOrderNumber(orderedCourseIds.indexOf(courseId) + 1);
                        pathCourseRepository.save(lpc);
                    });
        }
        return buildResponse(findById(pathId), user);
    }

    // ===== Student: Ghi danh vào toàn bộ path =====

    @Transactional
    public void enrollPath(Long pathId, User student) {
        LearningPath path = findById(pathId);
        if (!path.getIsPublished()) {
            throw new BadRequestException("Lộ trình này chưa được công khai");
        }

        List<LearningPathCourse> courses = pathCourseRepository.findByLearningPathIdOrderByOrderNumberAsc(pathId);
        if (courses.isEmpty()) {
            throw new BadRequestException("Lộ trình này chưa có khóa học nào");
        }

        int enrolledCount = 0;
        for (LearningPathCourse lpc : courses) {
            Long courseId = lpc.getCourse().getId();
            if (!enrollmentRepository.existsByUserIdAndCourseId(student.getId(), courseId)) {
                Enrollment enrollment = Enrollment.builder()
                        .user(student)
                        .course(lpc.getCourse())
                        .progress(0)
                        .build();
                enrollmentRepository.save(enrollment);
                enrolledCount++;
            }
        }
        log.info("Student {} enrolled in path {} ({} new courses)", student.getEmail(), pathId, enrolledCount);
    }

    // ===== Private helpers =====

    private LearningPath findById(Long id) {
        return pathRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Learning Path", id));
    }

    private void checkOwnership(LearningPath path, User user) {
        if (user.getRole() == Role.ADMIN) return;
        if (!path.getCreator().getId().equals(user.getId())) {
            throw new ForbiddenException("Bạn không có quyền chỉnh sửa lộ trình này");
        }
    }

    private boolean isOwnerOrAdmin(LearningPath path, User user) {
        return user.getRole() == Role.ADMIN || path.getCreator().getId().equals(user.getId());
    }

    private boolean isStudentEnrolledInPath(LearningPath path, User student) {
        if (path.getCourses().isEmpty()) return false;
        // Coi là "đã enroll vào path" nếu đã enroll ít nhất 1 khóa trong path
        return path.getCourses().stream().anyMatch(lpc ->
                enrollmentRepository.existsByUserIdAndCourseId(student.getId(), lpc.getCourse().getId()));
    }

    /**
     * Xây dựng response, kèm thông tin progress của student nếu có.
     */
    private LearningPathResponse buildResponse(LearningPath path, User currentUser) {
        List<LearningPathResponse.PathCourseItem> courseItems = new ArrayList<>();
        int totalCompleted = 0;

        for (LearningPathCourse lpc : path.getCourses()) {
            Course course = lpc.getCourse();
            boolean enrolled = false;
            boolean completed = false;
            int progress = 0;

            if (currentUser != null) {
                var enrollmentOpt = enrollmentRepository.findByUserIdAndCourseId(currentUser.getId(), course.getId());
                if (enrollmentOpt.isPresent()) {
                    enrolled = true;
                    progress = enrollmentOpt.get().getProgress() != null ? enrollmentOpt.get().getProgress() : 0;
                    completed = enrollmentOpt.get().getCompletedAt() != null || progress >= 100;
                    if (completed) totalCompleted++;
                }
            }

            courseItems.add(LearningPathResponse.PathCourseItem.builder()
                    .courseId(course.getId())
                    .courseTitle(course.getTitle())
                    .courseThumbnailUrl(course.getThumbnailUrl())
                    .teacherName(course.getTeacher().getFullName())
                    .orderNumber(lpc.getOrderNumber())
                    .isEnrolled(enrolled)
                    .isCompleted(completed)
                    .progressPercent(progress)
                    .build());
        }

        int totalCourses = courseItems.size();
        Integer progressPercent = totalCourses > 0
                ? (int) ((totalCompleted * 100.0) / totalCourses)
                : null;

        return LearningPathResponse.builder()
                .id(path.getId())
                .title(path.getTitle())
                .description(path.getDescription())
                .thumbnailUrl(path.getThumbnailUrl())
                .isPublished(path.getIsPublished())
                .creatorId(path.getCreator().getId())
                .creatorName(path.getCreator().getFullName())
                .totalCourses(totalCourses)
                .createdAt(path.getCreatedAt())
                .progressPercent(progressPercent)
                .completedCourses(totalCompleted)
                .courses(courseItems)
                .build();
    }
}
