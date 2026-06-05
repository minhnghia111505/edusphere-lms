# DATABASE DESIGN — EduSphere LMS

## 1. Overview

EduSphere sử dụng **MySQL 8.x** với **Spring Data JPA** (Hibernate).  
Database được thiết kế theo nguyên tắc **normalized**, tối ưu cho read operations.

---

## 2. Entity Relationship Diagram (ERD)

```
┌──────────────┐       ┌────────────────┐       ┌──────────────┐
│    users     │       │    courses      │       │  categories  │
├──────────────┤       ├────────────────┤       ├──────────────┤
│ id (PK)      │       │ id (PK)        │       │ id (PK)      │
│ full_name    │       │ title          │       │ name         │
│ email        │──┐    │ description    │──────►│ slug         │
│ password     │  │    │ thumbnail_url  │       │ created_at   │
│ avatar_url   │  │    │ price          │       └──────────────┘
│ role         │  │    │ level          │
│ is_active    │  │    │ status         │
│ created_at   │  │    │ teacher_id(FK) │──────► users.id
│ updated_at   │  │    │ category_id(FK)│
└──────┬───────┘  │    │ created_at     │
       │          │    │ updated_at     │
       │          │    └───────┬────────┘
       │          │            │
       │    ┌─────▼────────────▼──────┐
       │    │      enrollments        │
       │    ├─────────────────────────┤
       │    │ id (PK)                 │
       │    │ user_id (FK)   ─────────┼──► users.id
       │    │ course_id (FK) ─────────┼──► courses.id
       │    │ progress (0-100)        │
       │    │ enrolled_at             │
       │    │ completed_at            │
       │    └─────────────────────────┘
       │
       │    ┌──────────────┐       ┌─────────────────┐
       │    │   lessons    │       │ lesson_progress  │
       │    ├──────────────┤       ├─────────────────┤
       │    │ id (PK)      │       │ id (PK)         │
       │    │ course_id(FK)│       │ user_id (FK)    │──► users.id
       │    │ title        │       │ lesson_id (FK)  │──► lessons.id
       │    │ description  │       │ is_completed    │
       │    │ content_type │       │ watched_seconds │
       │    │ video_url    │       │ completed_at    │
       │    │ pdf_url      │       └─────────────────┘
       │    │ duration     │
       │    │ order_number │
       │    │ is_free      │
       │    └──────┬───────┘
       │           │
       │    ┌──────▼───────┐       ┌──────────────┐
       │    │   quizzes    │       │  questions   │
       │    ├──────────────┤       ├──────────────┤
       │    │ id (PK)      │       │ id (PK)      │
       │    │ lesson_id(FK)│       │ quiz_id (FK) │──► quizzes.id
       │    │ course_id(FK)│       │ content      │
       │    │ title        │       │ type         │
       │    │ description  │       │ order_number │
       │    │ time_limit   │       │ points       │
       │    │ pass_score   │       └──────┬───────┘
       │    │ created_at   │              │
       │    └──────────────┘       ┌──────▼───────┐
       │                           │   answers    │
       │                           ├──────────────┤
       │                           │ id (PK)      │
       │                           │ question_id  │──► questions.id
       │                           │ content      │
       │                           │ is_correct   │
       │                           └──────────────┘
       │
       │    ┌─────────────────┐       ┌──────────────────────┐
       │    │  quiz_attempts  │       │ quiz_attempt_answers  │
       │    ├─────────────────┤       ├──────────────────────┤
       │    │ id (PK)         │       │ id (PK)              │
       │    │ user_id (FK)    │──►    │ attempt_id (FK)      │──► quiz_attempts.id
       │    │ quiz_id (FK)    │       │ question_id (FK)     │──► questions.id
       │    │ score           │       │ answer_id (FK)       │──► answers.id
       │    │ passed          │       │ is_correct           │
       │    │ started_at      │       └──────────────────────┘
       │    │ submitted_at    │
       │    └─────────────────┘
       │
       │    ┌───────────────┐
       │    │ notifications │
       │    ├───────────────┤
       │    │ id (PK)       │
       │    │ user_id (FK)  │──► users.id
       │    │ title         │
       │    │ message       │
       │    │ type          │
       │    │ is_read       │
       │    │ reference_id  │
       │    │ reference_type│
       │    │ created_at    │
       │    └───────────────┘
       │
       │    ┌──────────────┐
       │    │ certificates │
       │    ├──────────────┤
       │    │ id (PK)      │
       │    │ user_id (FK) │──► users.id
       │    │ course_id(FK)│──► courses.id
       │    │ cert_url     │
       │    │ issued_at    │
       │    └──────────────┘
       │
       │    ┌───────────────┐
       └───►│ chat_messages │
            ├───────────────┤
            │ id (PK)       │
            │ user_id (FK)  │──► users.id
            │ session_id    │
            │ role          │ (USER / ASSISTANT)
            │ content       │
            │ created_at    │
            └───────────────┘

       ┌──────────┐
       │   otps   │
       ├──────────┤
       │ id (PK)  │
       │ email    │
       │ otp_code │
       │ type     │ (REGISTER / FORGOT_PASSWORD)
       │ is_used  │
       │ expires_at│
       │ created_at│
       └──────────┘
```

---

## 3. Table Descriptions

### 3.1 users
Bảng người dùng chính. Lưu thông tin tài khoản, role, trạng thái.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| full_name | VARCHAR(100) | Họ tên đầy đủ |
| email | VARCHAR(100) UNIQUE | Email đăng nhập |
| password | VARCHAR(255) | BCrypt hashed |
| avatar_url | VARCHAR(500) | Cloudinary URL |
| role | ENUM | ADMIN, TEACHER, STUDENT |
| is_active | BOOLEAN | Trạng thái tài khoản |
| created_at | DATETIME | Ngày tạo |
| updated_at | DATETIME | Ngày cập nhật |

### 3.2 categories
Danh mục khóa học.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| name | VARCHAR(100) | Tên danh mục |
| slug | VARCHAR(100) UNIQUE | URL-friendly name |
| created_at | DATETIME | Ngày tạo |

### 3.3 courses
Khóa học. Mỗi khóa học thuộc một teacher và một category.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| title | VARCHAR(200) | Tên khóa học |
| description | TEXT | Mô tả chi tiết |
| thumbnail_url | VARCHAR(500) | Ảnh thumbnail |
| price | DECIMAL(10,2) | Giá (0 = miễn phí) |
| level | ENUM | BEGINNER, INTERMEDIATE, ADVANCED |
| status | ENUM | DRAFT, PUBLISHED, ARCHIVED |
| teacher_id | BIGINT FK | Giáo viên tạo |
| category_id | BIGINT FK | Danh mục |
| created_at | DATETIME | Ngày tạo |
| updated_at | DATETIME | Ngày cập nhật |

### 3.4 lessons
Bài học trong khóa học.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| course_id | BIGINT FK | Thuộc khóa học |
| title | VARCHAR(200) | Tên bài học |
| description | TEXT | Mô tả |
| content_type | ENUM | VIDEO, PDF, TEXT |
| video_url | VARCHAR(500) | Cloudinary video URL |
| pdf_url | VARCHAR(500) | Cloudinary PDF URL |
| duration | INT | Thời lượng (giây) |
| order_number | INT | Thứ tự trong course |
| is_free | BOOLEAN | Bài học miễn phí xem thử |
| created_at | DATETIME | Ngày tạo |
| updated_at | DATETIME | Ngày cập nhật |

### 3.5 enrollments
Đăng ký khóa học của học viên.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| user_id | BIGINT FK | Học viên |
| course_id | BIGINT FK | Khóa học |
| progress | INT (0-100) | Tiến độ hoàn thành % |
| enrolled_at | DATETIME | Ngày đăng ký |
| completed_at | DATETIME | Ngày hoàn thành |

### 3.6 lesson_progress
Tiến độ học từng bài của học viên.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| user_id | BIGINT FK | Học viên |
| lesson_id | BIGINT FK | Bài học |
| is_completed | BOOLEAN | Đã hoàn thành chưa |
| watched_seconds | INT | Đã xem bao nhiêu giây |
| completed_at | DATETIME | Thời điểm hoàn thành |

### 3.7 quizzes
Quiz thuộc về một lesson hoặc một course.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| lesson_id | BIGINT FK NULL | Thuộc bài học (optional) |
| course_id | BIGINT FK | Thuộc khóa học |
| title | VARCHAR(200) | Tên quiz |
| description | TEXT | Mô tả |
| time_limit | INT | Giới hạn thời gian (phút) |
| pass_score | INT | Điểm đậu (%) |
| created_at | DATETIME | Ngày tạo |

### 3.8 questions
Câu hỏi trong quiz.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| quiz_id | BIGINT FK | Thuộc quiz |
| content | TEXT | Nội dung câu hỏi |
| type | ENUM | SINGLE_CHOICE, MULTIPLE_CHOICE |
| order_number | INT | Thứ tự |
| points | INT | Điểm của câu hỏi |

### 3.9 answers
Đáp án cho từng câu hỏi.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| question_id | BIGINT FK | Thuộc câu hỏi |
| content | VARCHAR(500) | Nội dung đáp án |
| is_correct | BOOLEAN | Đáp án đúng |

### 3.10 quiz_attempts
Lần làm bài của học viên.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| user_id | BIGINT FK | Học viên |
| quiz_id | BIGINT FK | Quiz đã làm |
| score | DECIMAL(5,2) | Điểm đạt được |
| passed | BOOLEAN | Có đậu không |
| started_at | DATETIME | Bắt đầu làm |
| submitted_at | DATETIME | Nộp bài |

### 3.11 quiz_attempt_answers
Chi tiết câu trả lời trong mỗi lần làm bài.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| attempt_id | BIGINT FK | Lần làm bài |
| question_id | BIGINT FK | Câu hỏi |
| answer_id | BIGINT FK | Đáp án đã chọn |
| is_correct | BOOLEAN | Có đúng không |

### 3.12 notifications
Thông báo cho người dùng.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| user_id | BIGINT FK | Người nhận |
| title | VARCHAR(200) | Tiêu đề |
| message | TEXT | Nội dung |
| type | ENUM | COURSE, QUIZ, SYSTEM, CERTIFICATE |
| is_read | BOOLEAN | Đã đọc chưa |
| reference_id | BIGINT | ID của object liên quan |
| reference_type | VARCHAR(50) | Loại object |
| created_at | DATETIME | Thời gian |

### 3.13 certificates
Chứng chỉ hoàn thành khóa học.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| user_id | BIGINT FK | Học viên |
| course_id | BIGINT FK | Khóa học |
| certificate_url | VARCHAR(500) | URL file PDF trên Cloudinary |
| issued_at | DATETIME | Ngày cấp |

### 3.14 chat_messages
Lịch sử chat với AI chatbot.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| user_id | BIGINT FK | Người dùng |
| session_id | VARCHAR(100) | Session chat |
| role | ENUM | USER, ASSISTANT |
| content | TEXT | Nội dung tin nhắn |
| created_at | DATETIME | Thời gian |

### 3.15 otps
OTP để xác thực email.

| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT PK | Auto increment |
| email | VARCHAR(100) | Email nhận OTP |
| otp_code | VARCHAR(10) | Mã OTP |
| type | ENUM | REGISTER, FORGOT_PASSWORD |
| is_used | BOOLEAN | Đã dùng chưa |
| expires_at | DATETIME | Hết hạn lúc |
| created_at | DATETIME | Tạo lúc |

---

## 4. Key Relationships

```
users (1) ──────────── (N) courses        [teacher creates courses]
users (1) ──────────── (N) enrollments    [student enrolls courses]
users (1) ──────────── (N) quiz_attempts  [student takes quizzes]
users (1) ──────────── (N) certificates   [student earns certificates]
users (1) ──────────── (N) chat_messages  [student chats with AI]
users (1) ──────────── (N) notifications  [user receives notifications]

courses (1) ─────────── (N) lessons       [course has lessons]
courses (1) ─────────── (N) quizzes       [course has quizzes]
courses (1) ─────────── (N) enrollments   [course has enrollments]
courses (1) ─────────── (N) certificates  [course generates certificates]

lessons (1) ─────────── (N) lesson_progress [lesson has progress records]
lessons (1) ─────────── (1) quizzes          [lesson can have a quiz]

quizzes (1) ─────────── (N) questions     [quiz has questions]
quizzes (1) ─────────── (N) quiz_attempts [quiz has attempts]

questions (1) ──────── (N) answers        [question has answers]
quiz_attempts (1) ─── (N) quiz_attempt_answers [attempt has answers]
```

---

## 5. Indexes

```sql
-- Performance indexes
CREATE INDEX idx_courses_teacher ON courses(teacher_id);
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_lessons_course ON lessons(course_id);
CREATE INDEX idx_enrollments_user ON enrollments(user_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_quiz_attempts_user ON quiz_attempts(user_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, is_read);
CREATE INDEX idx_chat_messages_session ON chat_messages(session_id);
CREATE INDEX idx_otps_email ON otps(email, type, is_used);
```
