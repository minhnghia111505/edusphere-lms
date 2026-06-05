# BACKEND TESTING GUIDE — EduSphere LMS

## Prerequisites

| Tool | Install |
|------|---------|
| Postman / Insomnia | [postman.com](https://postman.com) |
| MySQL Workbench | Optional |
| Java 21 + Maven | Required |

---

## 1. Start the Backend

### Option A: Maven
```bash
cd backend
mvn spring-boot:run
```

### Option B: Docker
```bash
# Copy and fill .env
cp backend/.env.example .env

# Start MySQL + Backend
docker-compose up -d

# View logs
docker-compose logs -f backend
```

**Backend URL**: `http://localhost:8080`  
**Swagger UI**: `http://localhost:8080/swagger-ui.html`

---

## 2. Authentication Testing

### 2.1 Register

```http
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "fullName": "Nguyen Van A",
  "email": "student@test.com",
  "password": "Test@1234"
}
```

**Expected**: `201 Created`
```json
{
  "success": true,
  "status": 201,
  "message": "Registration successful",
  "data": {
    "id": 2,
    "fullName": "Nguyen Van A",
    "email": "student@test.com",
    "role": "STUDENT"
  }
}
```

---

### 2.2 Login

```http
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "email": "admin@edusphere.com",
  "password": "Admin@123"
}
```

**Expected**: `200 OK`
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "uuid-token",
    "tokenType": "Bearer",
    "expiresIn": 900000,
    "user": { "role": "ADMIN", ... }
  }
}
```

> ✅ **Copy the `accessToken`** — use it as Bearer token for all protected requests.

---

### 2.3 Get Current User

```http
GET http://localhost:8080/api/auth/me
Authorization: Bearer <access_token>
```

---

### 2.4 Refresh Token

```http
POST http://localhost:8080/api/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "<your_refresh_token>"
}
```

---

### 2.5 Forgot Password Flow

**Step 1** — Send OTP:
```http
POST http://localhost:8080/api/auth/forgot-password
Content-Type: application/json

{ "email": "student@test.com" }
```

**Step 2** — Verify OTP (check email):
```http
POST http://localhost:8080/api/auth/verify-otp
Content-Type: application/json

{ "email": "student@test.com", "otpCode": "123456" }
```

**Step 3** — Reset password:
```http
POST http://localhost:8080/api/auth/reset-password
Content-Type: application/json

{
  "email": "student@test.com",
  "otpCode": "123456",
  "newPassword": "NewPass@123"
}
```

---

## 3. Course API Testing

> All course endpoints require `Authorization: Bearer <token>`

### 3.1 Create Course (Teacher/Admin)

```http
POST http://localhost:8080/api/courses
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "title": "Complete Java Spring Boot Course",
  "description": "Learn Spring Boot from scratch",
  "price": 0,
  "level": "BEGINNER",
  "categoryId": 1
}
```

### 3.2 List Published Courses (Public)

```http
GET http://localhost:8080/api/courses?keyword=java&page=0&size=12
```

### 3.3 Publish Course

```http
POST http://localhost:8080/api/courses/1/publish
Authorization: Bearer <teacher_token>
```

### 3.4 Enroll Course

```http
POST http://localhost:8080/api/courses/1/enroll
Authorization: Bearer <student_token>
```

---

## 4. Lesson API Testing

### 4.1 Create Lesson

```http
POST http://localhost:8080/api/courses/1/lessons
Authorization: Bearer <teacher_token>
Content-Type: application/json

{
  "title": "Introduction to Spring Boot",
  "contentType": "VIDEO",
  "videoUrl": "https://cloudinary.com/video/...",
  "duration": 1200,
  "orderNumber": 1,
  "isFree": true
}
```

### 4.2 Get Lessons

```http
GET http://localhost:8080/api/courses/1/lessons
Authorization: Bearer <token>
```

### 4.3 Update Progress

```http
POST http://localhost:8080/api/lessons/1/progress
Authorization: Bearer <student_token>
Content-Type: application/json

{ "watchedSeconds": 1100 }
```

---

## 5. Quiz API Testing

### 5.1 Create Quiz

```http
POST http://localhost:8080/api/courses/1/quizzes
Authorization: Bearer <teacher_token>
Content-Type: application/json

{
  "title": "Spring Boot Basics Quiz",
  "passScore": 70,
  "timeLimit": 30,
  "questions": [
    {
      "content": "What annotation marks a Spring Boot main class?",
      "type": "SINGLE_CHOICE",
      "points": 1,
      "answers": [
        { "content": "@SpringBootApplication", "isCorrect": true },
        { "content": "@RestController",        "isCorrect": false },
        { "content": "@Service",               "isCorrect": false },
        { "content": "@Component",             "isCorrect": false }
      ]
    }
  ]
}
```

### 5.2 Start Attempt

```http
POST http://localhost:8080/api/quizzes/1/attempt
Authorization: Bearer <student_token>
```

### 5.3 Submit Attempt

```http
POST http://localhost:8080/api/quizzes/submit
Authorization: Bearer <student_token>
Content-Type: application/json

{
  "attemptId": 1,
  "answers": [
    {
      "questionId": 1,
      "selectedAnswerIds": [1]
    }
  ]
}
```

---

## 6. Notification API Testing

```http
GET  http://localhost:8080/api/notifications?page=0&size=20
PUT  http://localhost:8080/api/notifications/1/read
PUT  http://localhost:8080/api/notifications/read-all
GET  http://localhost:8080/api/notifications/unread-count
```

---

## 7. AI Chatbot Testing

```http
POST http://localhost:8080/api/chatbot/message
Authorization: Bearer <student_token>
Content-Type: application/json

{
  "message": "Can you explain what REST API means?",
  "sessionId": null
}
```

**Summarize lesson:**
```http
POST http://localhost:8080/api/chatbot/summarize
Authorization: Bearer <student_token>
Content-Type: application/json

{
  "content": "Spring Boot is an opinionated framework..."
}
```

---

## 8. Certificate Testing

```http
POST http://localhost:8080/api/certificates/generate/1
Authorization: Bearer <student_token>

GET http://localhost:8080/api/certificates/my
Authorization: Bearer <student_token>
```

> ⚠️ **Note**: Certificate generation requires course progress = 100%.

---

## 9. Common Error Responses

| Status | Meaning | Fix |
|--------|---------|-----|
| `400` | Bad Request / Validation error | Check request body |
| `401` | Unauthorized | Add/refresh Bearer token |
| `403` | Forbidden | Check user role permissions |
| `404` | Not Found | Check resource ID |
| `422` | Validation Failed | Check field validation errors |
| `500` | Server Error | Check application logs |

---

## 10. Postman Setup

1. Create a **Collection**: `EduSphere API`
2. Add **Collection Variable**: `baseUrl = http://localhost:8080`
3. Add **Authorization**: Type = Bearer Token, Token = `{{accessToken}}`
4. In Login request, add **Test script**:

```javascript
if (pm.response.code === 200) {
    const res = pm.response.json();
    pm.collectionVariables.set("accessToken", res.data.accessToken);
    pm.collectionVariables.set("refreshToken", res.data.refreshToken);
    console.log("Token saved:", res.data.accessToken);
}
```

---

## 11. Debugging Tips

### Check application logs
```bash
# Maven run
# Logs appear in terminal

# Docker
docker-compose logs -f backend
docker-compose logs -f mysql
```

### Enable SQL logging (dev only)
In `application.yml`:
```yaml
spring:
  jpa:
    show-sql: true
    properties:
      hibernate:
        format_sql: true
logging:
  level:
    org.hibernate.SQL: DEBUG
```

### Test WebSocket (Notifications)
Use a WebSocket client like [Postman WebSocket](https://www.postman.com/):
1. Connect to: `ws://localhost:8080/ws/websocket`
2. Subscribe to: `/user/queue/notifications`
3. Include JWT token in connection headers

---

## 12. Quick Test Checklist

```
[ ] Backend starts without errors (port 8080)
[ ] Swagger UI loads at /swagger-ui.html
[ ] Register new user → 201
[ ] Login → receive accessToken + refreshToken
[ ] GET /api/auth/me → returns user profile
[ ] Create course (as Teacher/Admin) → 201
[ ] Publish course → status = PUBLISHED
[ ] Enroll in course (as Student) → 200
[ ] Create lesson in course → 201
[ ] Update lesson progress → 200
[ ] Create quiz with questions → 201
[ ] Start quiz attempt → 201
[ ] Submit quiz → receive score + passed
[ ] Get notifications → paginated list
[ ] Chatbot message → AI response
[ ] Generate certificate (100% progress) → PDF URL
```
