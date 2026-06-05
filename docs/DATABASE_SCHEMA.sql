-- ============================================================
-- DATABASE SCHEMA — EduSphere LMS
-- MySQL 8.x
-- ============================================================

CREATE DATABASE IF NOT EXISTS edusphere_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE edusphere_db;

-- ============================================================
-- TABLE: categories
-- ============================================================
CREATE TABLE categories (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    slug       VARCHAR(100) NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE users (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name  VARCHAR(100)  NOT NULL,
    email      VARCHAR(100)  NOT NULL UNIQUE,
    password   VARCHAR(255)  NULL,                       -- NULL nếu OAuth2
    avatar_url VARCHAR(500)  NULL,
    role       ENUM('ADMIN', 'TEACHER', 'STUDENT') NOT NULL DEFAULT 'STUDENT',
    is_active  BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at DATETIME      DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: refresh_tokens
-- ============================================================
CREATE TABLE refresh_tokens (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT       NOT NULL,
    token      VARCHAR(500) NOT NULL UNIQUE,
    expires_at DATETIME     NOT NULL,
    created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: otps
-- ============================================================
CREATE TABLE otps (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    email      VARCHAR(100) NOT NULL,
    otp_code   VARCHAR(10)  NOT NULL,
    type       ENUM('REGISTER', 'FORGOT_PASSWORD') NOT NULL,
    is_used    BOOLEAN      NOT NULL DEFAULT FALSE,
    expires_at DATETIME     NOT NULL,
    created_at DATETIME     DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: courses
-- ============================================================
CREATE TABLE courses (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    title         VARCHAR(200)   NOT NULL,
    description   TEXT           NULL,
    thumbnail_url VARCHAR(500)   NULL,
    price         DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    level         ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED') NOT NULL DEFAULT 'BEGINNER',
    status        ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED')       NOT NULL DEFAULT 'DRAFT',
    teacher_id    BIGINT         NOT NULL,
    category_id   BIGINT         NULL,
    created_at    DATETIME       DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_course_teacher  FOREIGN KEY (teacher_id)  REFERENCES users (id),
    CONSTRAINT fk_course_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: lessons
-- ============================================================
CREATE TABLE lessons (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_id    BIGINT       NOT NULL,
    title        VARCHAR(200) NOT NULL,
    description  TEXT         NULL,
    content_type ENUM('VIDEO', 'PDF', 'TEXT') NOT NULL DEFAULT 'VIDEO',
    video_url    VARCHAR(500) NULL,
    pdf_url      VARCHAR(500) NULL,
    duration     INT          NULL DEFAULT 0,              -- seconds
    order_number INT          NOT NULL DEFAULT 0,
    is_free      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_lesson_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: enrollments
-- ============================================================
CREATE TABLE enrollments (
    id           BIGINT   AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT   NOT NULL,
    course_id    BIGINT   NOT NULL,
    progress     INT      NOT NULL DEFAULT 0,              -- 0-100 %
    enrolled_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME NULL,
    UNIQUE KEY uq_enrollment (user_id, course_id),
    CONSTRAINT fk_enroll_user   FOREIGN KEY (user_id)   REFERENCES users (id)   ON DELETE CASCADE,
    CONSTRAINT fk_enroll_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: lesson_progress
-- ============================================================
CREATE TABLE lesson_progress (
    id              BIGINT   AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT   NOT NULL,
    lesson_id       BIGINT   NOT NULL,
    is_completed    BOOLEAN  NOT NULL DEFAULT FALSE,
    watched_seconds INT      NOT NULL DEFAULT 0,
    completed_at    DATETIME NULL,
    UNIQUE KEY uq_lesson_progress (user_id, lesson_id),
    CONSTRAINT fk_lp_user   FOREIGN KEY (user_id)   REFERENCES users (id)   ON DELETE CASCADE,
    CONSTRAINT fk_lp_lesson FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: quizzes
-- ============================================================
CREATE TABLE quizzes (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_id   BIGINT       NOT NULL,
    lesson_id   BIGINT       NULL,
    title       VARCHAR(200) NOT NULL,
    description TEXT         NULL,
    time_limit  INT          NULL,                         -- minutes, NULL = no limit
    pass_score  INT          NOT NULL DEFAULT 70,          -- %
    created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_quiz_course  FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE,
    CONSTRAINT fk_quiz_lesson  FOREIGN KEY (lesson_id) REFERENCES lessons (id) ON DELETE SET NULL
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: questions
-- ============================================================
CREATE TABLE questions (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    quiz_id      BIGINT NOT NULL,
    content      TEXT   NOT NULL,
    type         ENUM('SINGLE_CHOICE', 'MULTIPLE_CHOICE') NOT NULL DEFAULT 'SINGLE_CHOICE',
    order_number INT    NOT NULL DEFAULT 0,
    points       INT    NOT NULL DEFAULT 1,
    CONSTRAINT fk_question_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: answers
-- ============================================================
CREATE TABLE answers (
    id          BIGINT        AUTO_INCREMENT PRIMARY KEY,
    question_id BIGINT        NOT NULL,
    content     VARCHAR(500)  NOT NULL,
    is_correct  BOOLEAN       NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_answer_question FOREIGN KEY (question_id) REFERENCES questions (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: quiz_attempts
-- ============================================================
CREATE TABLE quiz_attempts (
    id           BIGINT         AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT         NOT NULL,
    quiz_id      BIGINT         NOT NULL,
    score        DECIMAL(5, 2)  NULL DEFAULT 0.00,
    passed       BOOLEAN        NOT NULL DEFAULT FALSE,
    started_at   DATETIME       DEFAULT CURRENT_TIMESTAMP,
    submitted_at DATETIME       NULL,
    CONSTRAINT fk_attempt_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_attempt_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: quiz_attempt_answers
-- ============================================================
CREATE TABLE quiz_attempt_answers (
    id          BIGINT  AUTO_INCREMENT PRIMARY KEY,
    attempt_id  BIGINT  NOT NULL,
    question_id BIGINT  NOT NULL,
    answer_id   BIGINT  NOT NULL,
    is_correct  BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_aa_attempt  FOREIGN KEY (attempt_id)  REFERENCES quiz_attempts (id) ON DELETE CASCADE,
    CONSTRAINT fk_aa_question FOREIGN KEY (question_id) REFERENCES questions (id),
    CONSTRAINT fk_aa_answer   FOREIGN KEY (answer_id)   REFERENCES answers (id)
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: notifications
-- ============================================================
CREATE TABLE notifications (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id        BIGINT       NOT NULL,
    title          VARCHAR(200) NOT NULL,
    message        TEXT         NOT NULL,
    type           ENUM('COURSE', 'QUIZ', 'SYSTEM', 'CERTIFICATE') NOT NULL DEFAULT 'SYSTEM',
    is_read        BOOLEAN      NOT NULL DEFAULT FALSE,
    reference_id   BIGINT       NULL,
    reference_type VARCHAR(50)  NULL,
    created_at     DATETIME     DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: certificates
-- ============================================================
CREATE TABLE certificates (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT       NOT NULL,
    course_id       BIGINT       NOT NULL,
    certificate_url VARCHAR(500) NULL,
    issued_at       DATETIME     DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_certificate (user_id, course_id),
    CONSTRAINT fk_cert_user   FOREIGN KEY (user_id)   REFERENCES users (id)   ON DELETE CASCADE,
    CONSTRAINT fk_cert_course FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- TABLE: chat_messages
-- ============================================================
CREATE TABLE chat_messages (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT      NOT NULL,
    session_id VARCHAR(100) NOT NULL,
    role       ENUM('USER', 'ASSISTANT') NOT NULL,
    content    TEXT        NOT NULL,
    created_at DATETIME    DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_chat_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_courses_teacher  ON courses (teacher_id);
CREATE INDEX idx_courses_status   ON courses (status);
CREATE INDEX idx_courses_category ON courses (category_id);
CREATE INDEX idx_lessons_course   ON lessons (course_id);
CREATE INDEX idx_enrollments_user   ON enrollments (user_id);
CREATE INDEX idx_enrollments_course ON enrollments (course_id);
CREATE INDEX idx_lp_user          ON lesson_progress (user_id);
CREATE INDEX idx_quiz_attempts_user ON quiz_attempts (user_id);
CREATE INDEX idx_notif_user       ON notifications (user_id);
CREATE INDEX idx_notif_user_read  ON notifications (user_id, is_read);
CREATE INDEX idx_chat_session     ON chat_messages (session_id);
CREATE INDEX idx_otps_email       ON otps (email, type, is_used);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Default categories
INSERT INTO categories (name, slug) VALUES
    ('Web Development', 'web-development'),
    ('Mobile Development', 'mobile-development'),
    ('Data Science', 'data-science'),
    ('DevOps', 'devops'),
    ('Design', 'design');

-- Default admin user (password: Admin@123 - BCrypt)
INSERT INTO users (full_name, email, password, role, is_active) VALUES
    ('Admin EduSphere', 'admin@edusphere.com',
     '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6', 'ADMIN', TRUE);
