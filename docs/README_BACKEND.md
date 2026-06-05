# EduSphere Backend — README

## Tech Stack

- **Java 21** + **Spring Boot 3.3**
- **Spring Security** + **JWT Authentication**
- **Spring Data JPA** + **MySQL 8**
- **Spring WebSocket** (STOMP)
- **Spring Mail** (Gmail SMTP)
- **Cloudinary** (media upload)
- **Google Gemini API** (AI chatbot)
- **iText 8** (PDF certificate)
- **SpringDoc OpenAPI** (Swagger)
- **Maven**

---

## Prerequisites

| Tool | Version |
|------|---------|
| Java | 21+ |
| Maven | 3.8+ |
| MySQL | 8.0+ |

---

## Quick Start

### 1. Clone & Setup

```bash
cd backend
cp .env.example .env
# Edit .env with your actual values
```

### 2. Create Database

```sql
CREATE DATABASE edusphere_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Run schema:
```bash
mysql -u root -p edusphere_db < ../docs/DATABASE_SCHEMA.sql
```

### 3. Configure application.yml

For first run, change `ddl-auto` to `create` in `application.yml`:
```yaml
jpa:
  hibernate:
    ddl-auto: create  # first run only
```

After first run, change back to `validate`.

### 4. Run

```bash
mvn spring-boot:run
```

Or with specific profile:
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

### 5. Access Swagger UI

```
http://localhost:8080/swagger-ui.html
```

---

## Project Structure

```
src/main/java/com/edusphere/
├── auth/           ← Authentication
├── otp/            ← OTP & Email
├── course/         ← Course management
├── lesson/         ← Lesson management
├── quiz/           ← Quiz system
├── notification/   ← Notifications
├── chatbot/        ← AI Chatbot
├── certificate/    ← PDF certificates
├── common/         ← Shared utilities
├── config/         ← App configuration
├── security/       ← JWT security
└── exception/      ← Error handling
```

---

## API Endpoints (Summary)

### Authentication
```
POST /api/auth/register         Register new account
POST /api/auth/login            Login → returns JWT
POST /api/auth/refresh-token    Refresh access token
POST /api/auth/forgot-password  Send OTP to email
POST /api/auth/verify-otp       Verify OTP code
POST /api/auth/reset-password   Reset password
```

### Courses
```
GET    /api/courses              List courses (paginated)
GET    /api/courses/{id}         Course detail
POST   /api/courses              Create course [TEACHER]
PUT    /api/courses/{id}         Update course [TEACHER]
DELETE /api/courses/{id}         Delete course [TEACHER/ADMIN]
POST   /api/courses/{id}/publish Publish course [TEACHER]
POST   /api/courses/{id}/enroll  Enroll [STUDENT]
```

### Full API docs: `http://localhost:8080/swagger-ui.html`

---

## Default Accounts (after seed data)

| Role | Email | Password |
|------|-------|---------|
| ADMIN | admin@edusphere.com | Admin@123 |

---

## Build for Production

```bash
mvn clean package -DskipTests
java -jar target/edusphere-backend-1.0.0.jar
```

---

## Environment Variables Reference

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | MySQL host | localhost |
| `DB_PORT` | MySQL port | 3306 |
| `DB_NAME` | Database name | edusphere_db |
| `DB_USERNAME` | MySQL username | root |
| `DB_PASSWORD` | MySQL password | - |
| `JWT_SECRET` | JWT signing key | - |
| `MAIL_USERNAME` | Gmail address | - |
| `MAIL_PASSWORD` | Gmail App Password | - |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud | - |
| `CLOUDINARY_API_KEY` | Cloudinary API key | - |
| `CLOUDINARY_API_SECRET` | Cloudinary secret | - |
| `GEMINI_API_KEY` | Google Gemini API key | - |
