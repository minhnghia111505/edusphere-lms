package com.edusphere.quiz.repository;

import com.edusphere.quiz.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByUserIdAndQuizIdOrderByStartedAtDesc(Long userId, Long quizId);
    List<QuizAttempt> findByQuizId(Long quizId);
    long countByUserId(Long userId);
    long countByUserIdAndPassedTrue(Long userId);
}
