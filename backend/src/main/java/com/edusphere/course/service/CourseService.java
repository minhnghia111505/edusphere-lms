package com.edusphere.course.service;

import com.edusphere.auth.entity.User;
import com.edusphere.auth.enums.Role;
import com.edusphere.common.dto.PageResponse;
import com.edusphere.course.dto.request.CourseRequest;
import com.edusphere.course.dto.response.CourseResponse;
import com.edusphere.course.entity.Category;
import com.edusphere.course.entity.Course;
import com.edusphere.course.entity.Enrollment;
import com.edusphere.course.enums.CourseStatus;
import com.edusphere.course.repository.CategoryRepository;
import com.edusphere.course.repository.CourseRepository;
import com.edusphere.course.repository.EnrollmentRepository;
import com.edusphere.exception.BadRequestException;
import com.edusphere.exception.ForbiddenException;
import com.edusphere.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Course service — handles CRUD, publish, enroll, search.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CourseService {

    private final CourseRepository courseRepository;
    private final CategoryRepository categoryRepository;
    private final EnrollmentRepository enrollmentRepository;

    // ===== List & Search =====

    public PageResponse<CourseResponse> getPublishedCourses(
            String keyword, Long categoryId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Course> coursePage = courseRepository.findByStatusAndKeyword(
                CourseStatus.PUBLISHED, keyword, categoryId, pageable);

        Page<CourseResponse> responsePage = coursePage.map(course -> {
            long count = enrollmentRepository.countByCourseId(course.getId());
            return CourseResponse.fromEntity(course, count);
        });

        return PageResponse.from(responsePage);
    }

    public PageResponse<CourseResponse> getTeacherCourses(Long teacherId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Course> coursePage = courseRepository.findByTeacherId(teacherId, pageable);
        Page<CourseResponse> responsePage = coursePage.map(course -> {
            long count = enrollmentRepository.countByCourseId(course.getId());
            return CourseResponse.fromEntity(course, count);
        });
        return PageResponse.from(responsePage);
    }

    // ===== Get One =====

    public CourseResponse getCourseById(Long id) {
        Course course = findCourseById(id);
        long enrollmentCount = enrollmentRepository.countByCourseId(id);
        return CourseResponse.fromEntity(course, enrollmentCount);
    }

    // ===== Create =====

    @Transactional
    public CourseResponse createCourse(CourseRequest request, User teacher) {
        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));
        }

        Course course = Course.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .thumbnailUrl(request.getThumbnailUrl())
                .price(request.getPrice() != null ? request.getPrice() : java.math.BigDecimal.ZERO)
                .level(request.getLevel() != null ? request.getLevel() : com.edusphere.course.enums.CourseLevel.BEGINNER)
                .status(CourseStatus.DRAFT)
                .teacher(teacher)
                .category(category)
                .build();

        Course saved = courseRepository.save(course);
        log.info("Course created: {} by teacher: {}", saved.getId(), teacher.getEmail());
        return CourseResponse.fromEntity(saved, 0L);
    }

    // ===== Update =====

    @Transactional
    public CourseResponse updateCourse(Long id, CourseRequest request, User currentUser) {
        Course course = findCourseById(id);
        checkOwnership(course, currentUser);

        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", request.getCategoryId()));
            course.setCategory(category);
        }

        if (request.getTitle() != null)        course.setTitle(request.getTitle());
        if (request.getDescription() != null)  course.setDescription(request.getDescription());
        if (request.getThumbnailUrl() != null) course.setThumbnailUrl(request.getThumbnailUrl());
        if (request.getPrice() != null)        course.setPrice(request.getPrice());
        if (request.getLevel() != null)        course.setLevel(request.getLevel());

        Course saved = courseRepository.save(course);
        long count = enrollmentRepository.countByCourseId(id);
        return CourseResponse.fromEntity(saved, count);
    }

    // ===== Delete =====

    @Transactional
    public void deleteCourse(Long id, User currentUser) {
        Course course = findCourseById(id);
        checkOwnership(course, currentUser);
        courseRepository.delete(course);
        log.info("Course deleted: {}", id);
    }

    // ===== Publish =====

    @Transactional
    public CourseResponse publishCourse(Long id, User currentUser) {
        Course course = findCourseById(id);
        checkOwnership(course, currentUser);

        if (course.getStatus() == CourseStatus.PUBLISHED) {
            throw new BadRequestException("Course is already published");
        }

        course.setStatus(CourseStatus.PUBLISHED);
        Course saved = courseRepository.save(course);
        log.info("Course published: {}", id);

        long count = enrollmentRepository.countByCourseId(id);
        return CourseResponse.fromEntity(saved, count);
    }

    // ===== Enroll =====

    @Transactional
    public void enrollCourse(Long courseId, User student) {
        Course course = findCourseById(courseId);

        if (course.getStatus() != CourseStatus.PUBLISHED) {
            throw new BadRequestException("This course is not available for enrollment");
        }

        // Chặn ghi danh trực tiếp khóa học có phí (phải đi qua thanh toán)
        if (course.getPrice() != null && course.getPrice().compareTo(java.math.BigDecimal.ZERO) > 0) {
            throw new BadRequestException("Khóa học này có phí. Vui lòng thanh toán để ghi danh.");
        }

        if (enrollmentRepository.existsByUserIdAndCourseId(student.getId(), courseId)) {
            throw new BadRequestException("You are already enrolled in this course");
        }

        Enrollment enrollment = Enrollment.builder()
                .user(student)
                .course(course)
                .progress(0)
                .build();

        enrollmentRepository.save(enrollment);
        log.info("Student {} enrolled in course {}", student.getEmail(), courseId);
    }

    // ===== All categories =====

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    // ===== Private helpers =====

    private Course findCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course", id));
    }

    private void checkOwnership(Course course, User currentUser) {
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        boolean isOwner = course.getTeacher().getId().equals(currentUser.getId());
        if (!isAdmin && !isOwner) {
            throw new ForbiddenException("You don't have permission to modify this course");
        }
    }
}
