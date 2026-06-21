package com.edusphere.quiz.service;

import com.edusphere.auth.entity.User;
import com.edusphere.auth.enums.Role;
import com.edusphere.course.entity.Course;
import com.edusphere.course.repository.CourseRepository;
import com.edusphere.exception.BadRequestException;
import com.edusphere.exception.ForbiddenException;
import com.edusphere.exception.ResourceNotFoundException;
import com.edusphere.quiz.dto.request.QuizRequest;
import com.edusphere.quiz.dto.request.QuizSubmitRequest;
import com.edusphere.quiz.dto.response.QuizDetailResponse;
import com.edusphere.quiz.dto.response.QuizDetailResponse.AnswerDetail;
import com.edusphere.quiz.dto.response.QuizDetailResponse.QuestionDetail;
import com.edusphere.quiz.dto.response.QuizResponse;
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
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Quiz service — quiz CRUD, detail loading, attempt start, auto grading.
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

    // ===== Get quiz list (with question count) =====

    public List<QuizResponse> getQuizzesByCourse(Long courseId) {
        return quizRepository.findByCourseId(courseId).stream()
                .map(q -> {
                    int count = questionRepository.findByQuizIdOrderByOrderNumberAsc(q.getId()).size();
                    return QuizResponse.fromEntity(q, count);
                })
                .collect(Collectors.toList());
    }

    // ===== Get quiz detail with all questions + answers =====

    public QuizDetailResponse getQuizDetail(Long id) {
        Quiz quiz = getQuizById(id);
        List<Question> questions = questionRepository.findByQuizIdOrderByOrderNumberAsc(id);

        List<QuestionDetail> questionDetails = questions.stream().map(q -> {
            List<Answer> answers = answerRepository.findByQuestionId(q.getId());
            return QuestionDetail.fromEntity(q, answers);
        }).collect(Collectors.toList());

        return QuizDetailResponse.fromEntity(quiz, questionDetails);
    }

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
        saveQuestionsAndAnswers(savedQuiz, request.getQuestions());

        log.info("Quiz created: {} for course: {}", savedQuiz.getId(), courseId);
        return savedQuiz;
    }

    // ===== Update Quiz (replace all questions) =====

    @Transactional
    public Quiz updateQuiz(Long quizId, QuizRequest request, User currentUser) {
        Quiz quiz = getQuizById(quizId);
        checkOwnerOrAdmin(quiz, currentUser);

        quiz.setTitle(request.getTitle());
        quiz.setDescription(request.getDescription());
        quiz.setTimeLimit(request.getTimeLimit());
        if (request.getPassScore() != null) quiz.setPassScore(request.getPassScore());

        // Delete old questions (cascade deletes answers)
        List<Question> oldQuestions = questionRepository.findByQuizIdOrderByOrderNumberAsc(quizId);
        for (Question q : oldQuestions) {
            answerRepository.deleteAll(answerRepository.findByQuestionId(q.getId()));
        }
        questionRepository.deleteAll(oldQuestions);

        // Save new questions
        saveQuestionsAndAnswers(quiz, request.getQuestions());

        Quiz saved = quizRepository.save(quiz);
        log.info("Quiz updated: {}", quizId);
        return saved;
    }

    // ===== Delete Quiz =====

    @Transactional
    public void deleteQuiz(Long quizId, User currentUser) {
        Quiz quiz = getQuizById(quizId);
        checkOwnerOrAdmin(quiz, currentUser);

        // Delete attempts first
        List<QuizAttempt> attempts = attemptRepository.findByQuizId(quizId);
        attemptRepository.deleteAll(attempts);

        // Delete questions + answers
        List<Question> questions = questionRepository.findByQuizIdOrderByOrderNumberAsc(quizId);
        for (Question q : questions) {
            answerRepository.deleteAll(answerRepository.findByQuestionId(q.getId()));
        }
        questionRepository.deleteAll(questions);

        quizRepository.delete(quiz);
        log.info("Quiz deleted: {}", quizId);
    }

    // ===== Start Attempt =====

    @Transactional
    public QuizAttempt startAttempt(Long quizId, User student) {
        Quiz quiz = getQuizById(quizId);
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
            throw new BadRequestException("Bài kiểm tra này đã được nộp.");
        }
        if (!attempt.getUser().getId().equals(student.getId())) {
            throw new BadRequestException("Bài kiểm tra này không thuộc về bạn.");
        }

        Quiz quiz = attempt.getQuiz();
        List<Question> questions = questionRepository.findByQuizIdOrderByOrderNumberAsc(quiz.getId());

        // Preload all answers for all questions in one pass
        Map<Long, List<Answer>> allAnswers = questions.stream()
                .collect(Collectors.toMap(
                        Question::getId,
                        q -> answerRepository.findByQuestionId(q.getId())
                ));

        int totalPoints = questions.stream().mapToInt(Question::getPoints).sum();
        int earnedPoints = 0;
        List<QuizResultResponse.QuestionResultDetail> details = new ArrayList<>();

        for (QuizSubmitRequest.AnswerSubmit submitted : request.getAnswers()) {
            Question question = questions.stream()
                    .filter(q -> q.getId().equals(submitted.getQuestionId()))
                    .findFirst().orElse(null);
            if (question == null) continue;

            List<Answer> qAnswers = allAnswers.getOrDefault(question.getId(), List.of());
            Set<Long> correctIds = qAnswers.stream().filter(Answer::getIsCorrect).map(Answer::getId).collect(Collectors.toSet());
            Set<Long> selectedIds = submitted.getSelectedAnswerIds() != null
                    ? Set.copyOf(submitted.getSelectedAnswerIds()) : Set.of();

            boolean isCorrect = correctIds.equals(selectedIds);
            if (isCorrect) earnedPoints += question.getPoints();

            // Build human-readable texts
            Map<Long, String> answerTextMap = qAnswers.stream()
                    .collect(Collectors.toMap(Answer::getId, Answer::getContent));

            List<String> correctTexts  = correctIds.stream().map(id -> answerTextMap.getOrDefault(id, "")).collect(Collectors.toList());
            List<String> selectedTexts = selectedIds.stream().map(id -> answerTextMap.getOrDefault(id, "")).collect(Collectors.toList());

            details.add(QuizResultResponse.QuestionResultDetail.builder()
                    .questionId(question.getId())
                    .questionContent(question.getContent())
                    .isCorrect(isCorrect)
                    .correctAnswerIds(new ArrayList<>(correctIds))
                    .selectedAnswerIds(new ArrayList<>(selectedIds))
                    .correctAnswerTexts(correctTexts)
                    .selectedAnswerTexts(selectedTexts)
                    .build());
        }

        BigDecimal score = totalPoints > 0
                ? BigDecimal.valueOf(earnedPoints * 100.0 / totalPoints).setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
        boolean passed = score.compareTo(BigDecimal.valueOf(quiz.getPassScore())) >= 0;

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

    // ===== Get my attempts =====

    public List<QuizAttempt> getMyAttempts(Long quizId, User student) {
        return attemptRepository.findByUserIdAndQuizIdOrderByStartedAtDesc(student.getId(), quizId);
    }

    // ===== Helpers =====

    public Quiz getQuizById(Long id) {
        return quizRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz", id));
    }

    private void checkOwnerOrAdmin(Quiz quiz, User user) {
        boolean isAdmin = user.getRole() == Role.ADMIN;
        boolean isOwner = quiz.getCourse() != null &&
                quiz.getCourse().getTeacher() != null &&
                quiz.getCourse().getTeacher().getId().equals(user.getId());
        if (!isAdmin && !isOwner) {
            throw new ForbiddenException("Bạn không có quyền chỉnh sửa quiz này.");
        }
    }

    private void saveQuestionsAndAnswers(Quiz quiz, List<QuizRequest.QuestionRequest> qRequests) {
        int order = 0;
        for (QuizRequest.QuestionRequest qReq : qRequests) {
            Question question = Question.builder()
                    .quiz(quiz)
                    .content(qReq.getContent())
                    .type(qReq.getType() != null ? QuestionType.valueOf(qReq.getType()) : QuestionType.SINGLE_CHOICE)
                    .orderNumber(qReq.getOrderNumber() != null ? qReq.getOrderNumber() : order)
                    .points(qReq.getPoints() != null ? qReq.getPoints() : 1)
                    .build();
            Question savedQ = questionRepository.save(question);

            for (QuizRequest.AnswerRequest aReq : qReq.getAnswers()) {
                answerRepository.save(Answer.builder()
                        .question(savedQ)
                        .content(aReq.getContent())
                        .isCorrect(Boolean.TRUE.equals(aReq.getIsCorrect()))
                        .build());
            }
            order++;
        }
    }
}
