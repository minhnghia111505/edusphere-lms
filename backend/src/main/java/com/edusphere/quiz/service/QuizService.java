package com.edusphere.quiz.service;

import com.edusphere.auth.entity.User;
import com.edusphere.course.entity.Course;
import com.edusphere.course.repository.CourseRepository;
import com.edusphere.exception.BadRequestException;
import com.edusphere.exception.ResourceNotFoundException;
import com.edusphere.quiz.dto.request.QuizRequest;
import com.edusphere.quiz.dto.request.QuizSubmitRequest;
import com.edusphere.quiz.dto.response.QuizResultResponse;
import com.edusphere.quiz.entity.*;
import com.edusphere.quiz.enums.QuestionType;
import com.edusphere.quiz.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Quiz service — quiz CRUD, attempt start, auto grading.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final QuizAttemptRepository attemptRepository;
    private final CourseRepository courseRepository;

    // ===== Create Quiz =====

    @Transactional
    public Quiz createQuiz(Long courseId, QuizRequest request, User teacher) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new ResourceNotFoundException("Course", courseId));

        Quiz quiz = Quiz.builder()
                .course(course)
                .title(request.getTitle())
                .description(request.getDescription())
                .timeLimit(request.getTimeLimit())
                .passScore(request.getPassScore() != null ? request.getPassScore() : 70)
                .build();

        Quiz savedQuiz = quizRepository.save(quiz);

        // Save questions and answers
        int order = 0;
        for (QuizRequest.QuestionRequest qReq : request.getQuestions()) {
            Question question = Question.builder()
                    .quiz(savedQuiz)
                    .content(qReq.getContent())
                    .type(qReq.getType() != null
                            ? QuestionType.valueOf(qReq.getType())
                            : QuestionType.SINGLE_CHOICE)
                    .orderNumber(qReq.getOrderNumber() != null ? qReq.getOrderNumber() : order)
                    .points(qReq.getPoints() != null ? qReq.getPoints() : 1)
                    .build();
            Question savedQ = questionRepository.save(question);

            for (QuizRequest.AnswerRequest aReq : qReq.getAnswers()) {
                Answer answer = Answer.builder()
                        .question(savedQ)
                        .content(aReq.getContent())
                        .isCorrect(Boolean.TRUE.equals(aReq.getIsCorrect()))
                        .build();
                answerRepository.save(answer);
            }
            order++;
        }

        log.info("Quiz created: {} for course: {}", savedQuiz.getId(), courseId);
        return savedQuiz;
    }

    // ===== Start Attempt =====

    @Transactional
    public QuizAttempt startAttempt(Long quizId, User student) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", quizId));

        QuizAttempt attempt = QuizAttempt.builder()
                .user(student)
                .quiz(quiz)
                .build();

        return attemptRepository.save(attempt);
    }

    // ===== Submit and Auto-Grade =====

    @Transactional
    public QuizResultResponse submitAttempt(QuizSubmitRequest request, User student) {
        QuizAttempt attempt = attemptRepository.findById(request.getAttemptId())
                .orElseThrow(() -> new ResourceNotFoundException("Attempt", request.getAttemptId()));

        if (attempt.getSubmittedAt() != null) {
            throw new BadRequestException("This attempt has already been submitted");
        }

        if (!attempt.getUser().getId().equals(student.getId())) {
            throw new BadRequestException("This attempt does not belong to you");
        }

        Quiz quiz = attempt.getQuiz();
        List<Question> questions = questionRepository.findByQuizIdOrderByOrderNumberAsc(quiz.getId());

        int totalPoints = questions.stream().mapToInt(Question::getPoints).sum();
        int earnedPoints = 0;
        List<QuizResultResponse.QuestionResultDetail> details = new ArrayList<>();

        for (QuizSubmitRequest.AnswerSubmit submitted : request.getAnswers()) {
            Question question = questions.stream()
                    .filter(q -> q.getId().equals(submitted.getQuestionId()))
                    .findFirst().orElse(null);

            if (question == null) continue;

            List<Answer> correctAnswers = answerRepository.findByQuestionIdAndIsCorrectTrue(question.getId());
            Set<Long> correctIds = correctAnswers.stream().map(Answer::getId).collect(Collectors.toSet());
            Set<Long> selectedIds = submitted.getSelectedAnswerIds() != null
                    ? Set.copyOf(submitted.getSelectedAnswerIds())
                    : Set.of();

            boolean isCorrect = correctIds.equals(selectedIds);
            if (isCorrect) earnedPoints += question.getPoints();

            details.add(QuizResultResponse.QuestionResultDetail.builder()
                    .questionId(question.getId())
                    .questionContent(question.getContent())
                    .isCorrect(isCorrect)
                    .correctAnswerIds(new ArrayList<>(correctIds))
                    .selectedAnswerIds(new ArrayList<>(selectedIds))
                    .build());
        }

        // Calculate score
        BigDecimal score = totalPoints > 0
                ? BigDecimal.valueOf(earnedPoints * 100.0 / totalPoints).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        boolean passed = score.compareTo(BigDecimal.valueOf(quiz.getPassScore())) >= 0;

        // Save result
        attempt.setScore(score);
        attempt.setPassed(passed);
        attempt.setSubmittedAt(LocalDateTime.now());
        attemptRepository.save(attempt);

        log.info("Quiz attempt {} submitted. Score: {}%, Passed: {}", attempt.getId(), score, passed);

        return QuizResultResponse.builder()
                .attemptId(attempt.getId())
                .quizId(quiz.getId())
                .quizTitle(quiz.getTitle())
                .score(score)
                .passed(passed)
                .passScore(quiz.getPassScore())
                .totalQuestions(questions.size())
                .correctAnswers((int) details.stream().filter(QuizResultResponse.QuestionResultDetail::getIsCorrect).count())
                .submittedAt(attempt.getSubmittedAt())
                .questionResults(details)
                .build();
    }

    // ===== Get quiz =====

    public Quiz getQuizById(Long id) {
        return quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", id));
    }

    public List<Quiz> getQuizzesByCourse(Long courseId) {
        return quizRepository.findByCourseId(courseId);
    }

    public List<QuizAttempt> getMyAttempts(Long quizId, User student) {
        return attemptRepository.findByUserIdAndQuizIdOrderByStartedAtDesc(student.getId(), quizId);
    }
}
