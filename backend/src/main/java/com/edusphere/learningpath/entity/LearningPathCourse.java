package com.edusphere.learningpath.entity;

import com.edusphere.course.entity.Course;
import jakarta.persistence.*;
import lombok.*;

/**
 * Junction table — gắn một Course vào LearningPath theo thứ tự orderNumber.
 */
@Entity
@Table(
    name = "learning_path_courses",
    uniqueConstraints = @UniqueConstraint(columnNames = {"path_id", "course_id"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LearningPathCourse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "path_id", nullable = false)
    private LearningPath learningPath;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "course_id", nullable = false)
    private Course course;

    @Column(name = "order_number", nullable = false)
    private Integer orderNumber;
}
