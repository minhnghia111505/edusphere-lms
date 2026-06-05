# SYSTEM ARCHITECTURE — EduSphere LMS

## 1. Overview

EduSphere là hệ thống Learning Management System (LMS) được xây dựng theo kiến trúc
**Modular Monolith** với **REST API**. Hệ thống bao gồm Backend (Spring Boot 3) và
Frontend (Next.js 15) giao tiếp qua HTTP/WebSocket.

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                         │
│                  Next.js 15 (Port 3000)                      │
│         TailwindCSS + Shadcn UI + Zustand + Axios            │
└─────────────────────────┬───────────────────────────────────┘
                          │  HTTP REST / WebSocket
┌─────────────────────────▼───────────────────────────────────┐
│                       API GATEWAY LAYER                      │
│              Spring Boot 3 Backend (Port 8080)               │
│         Spring Security + JWT + CORS Configuration          │
└──────┬──────────┬──────────┬──────────┬──────────┬──────────┘
       │          │          │          │          │
┌──────▼─┐  ┌────▼───┐  ┌───▼────┐  ┌─▼──────┐  ┌▼────────┐
│  Auth  │  │Course  │  │ Quiz   │  │Notifi- │  │   AI    │
│Module  │  │Lesson  │  │Module  │  │cation  │  │Chatbot  │
│        │  │Module  │  │        │  │Module  │  │Module   │
└──────┬─┘  └────┬───┘  └───┬────┘  └─┬──────┘  └┬────────┘
       │          │          │          │           │
┌──────▼──────────▼──────────▼──────────▼───────────▼────────┐
│                      DATA ACCESS LAYER                       │
│              Spring Data JPA + MySQL 8.x                     │
└─────────────────────────────────────────────────────────────┘
       │                              │
┌──────▼───────┐            ┌─────────▼──────────┐
│  Cloudinary  │            │    Gemini API       │
│ (Media CDN)  │            │  (AI Chatbot)       │
└──────────────┘            └────────────────────┘
```

---

## 2. Architecture Pattern

### 2.1 Backend — Modular Monolith

```
edu_antigravity/backend/
├── auth/           ← Authentication & Authorization
├── course/         ← Course & Category management
├── lesson/         ← Lesson, Video, PDF management
├── quiz/           ← Quiz, Question, Answer, Attempt
├── notification/   ← WebSocket Realtime Notifications
├── chatbot/        ← Gemini AI integration
├── certificate/    ← PDF Certificate generation
├── common/         ← Shared DTOs, Utils, Base classes
├── config/         ← App configuration beans
├── security/       ← JWT, Filter, Security config
└── exception/      ← Global exception handling
```

Mỗi module có đầy đủ:
- **Entity** → JPA entity, maps to DB table
- **Repository** → Spring Data JPA interface
- **Service** → Business logic
- **Controller** → REST endpoints
- **DTO** → Request/Response objects

### 2.2 Frontend — Feature-Based

```
edu_antigravity/frontend/
├── app/            ← Next.js App Router pages
├── components/     ← Reusable UI components
├── services/       ← Axios API service layer
├── store/          ← Zustand state management
├── hooks/          ← Custom React hooks
├── providers/      ← Context providers
└── types/          ← TypeScript type definitions
```

---

## 3. Authentication Flow

```
Client                Backend              Database
  │                      │                    │
  │─── POST /auth/login ─►│                    │
  │                      │── findByEmail ─────►│
  │                      │◄── User data ───────│
  │                      │── validatePassword   │
  │                      │── generateJWT        │
  │◄── {accessToken,     │                    │
  │     refreshToken} ───│                    │
  │                      │                    │
  │─── GET /api/** ──────►│                    │
  │   (Bearer token)     │── validateJWT        │
  │                      │── extractUser        │
  │◄── Protected data ───│                    │
```

### JWT Token Structure:
- **Access Token**: 15 phút (short-lived, dùng cho API calls)
- **Refresh Token**: 7 ngày (long-lived, lưu trong DB hoặc cookie)

---

## 4. Request/Response Flow

```
HTTP Request
    │
    ▼
JwtAuthenticationFilter
    │  (validate token, set SecurityContext)
    ▼
DispatcherServlet
    │
    ▼
Controller Layer
    │  (validate input DTO, call service)
    ▼
Service Layer
    │  (business logic, call repository)
    ▼
Repository Layer
    │  (JPA queries to MySQL)
    ▼
Database (MySQL)
    │
    ▼ (return Entity)
Service Layer
    │  (map Entity → Response DTO)
    ▼
Controller Layer
    │  (wrap in ApiResponse, return HTTP status)
    ▼
HTTP Response (JSON)
```

---

## 5. WebSocket Flow (Notifications)

```
Client                        Backend
  │                              │
  │── CONNECT /ws/notifications ─►│
  │   (with JWT token)           │── Authenticate user
  │◄── Connection established ───│
  │                              │
  │  [Event triggers: quiz done, │
  │   enrollment, new lesson]    │
  │                              │── Send to user topic
  │◄── {notification payload} ───│
  │   /user/queue/notifications  │
```

---

## 6. External Services

| Service | Purpose | Library |
|---------|---------|---------|
| **Cloudinary** | Upload & serve images, videos, PDFs | cloudinary-http45 |
| **Gemini API** | AI chatbot, lesson summary | google-ai-java |
| **JavaMail** | OTP email, notification email | spring-boot-starter-mail |
| **iText 7** | Generate PDF certificates | itext7-core |

---

## 7. Security Architecture

```
Request → JwtAuthenticationFilter
               │
               ├── Extract "Authorization: Bearer <token>"
               ├── Validate signature & expiry
               ├── Extract userId, role
               └── Set SecurityContextHolder

Controller → @PreAuthorize("hasRole('ADMIN')")
                           hasRole('TEACHER')")
                           hasRole('STUDENT')")
```

### Role Permissions:
| Feature | ADMIN | TEACHER | STUDENT |
|---------|-------|---------|---------|
| Manage users | ✅ | ❌ | ❌ |
| Create course | ✅ | ✅ | ❌ |
| Enroll course | ✅ | ✅ | ✅ |
| Take quiz | ✅ | ✅ | ✅ |
| View dashboard | ✅ | ✅ | ✅ |
| Generate certificate | ✅ | ❌ | ✅ |

---

## 8. Error Handling

```
Exception
    │
    ▼
GlobalExceptionHandler (@RestControllerAdvice)
    │
    ├── ResourceNotFoundException   → 404
    ├── BadRequestException         → 400
    ├── UnauthorizedException       → 401
    ├── ForbiddenException          → 403
    ├── ValidationException         → 422
    └── InternalServerException     → 500

Response Format:
{
  "success": false,
  "status": 404,
  "message": "Course not found",
  "errors": null,
  "timestamp": "2025-01-01T00:00:00"
}
```

---

## 9. API Response Structure

### Success:
```json
{
  "success": true,
  "status": 200,
  "message": "OK",
  "data": { ... },
  "timestamp": "2025-01-01T00:00:00"
}
```

### Paginated:
```json
{
  "success": true,
  "status": 200,
  "message": "OK",
  "data": {
    "content": [ ... ],
    "pageNumber": 0,
    "pageSize": 10,
    "totalElements": 100,
    "totalPages": 10,
    "last": false
  }
}
```

---

## 10. Tech Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| Language | Java | 21 |
| Framework | Spring Boot | 3.x |
| Security | Spring Security + JWT | - |
| ORM | Spring Data JPA + Hibernate | - |
| Database | MySQL | 8.x |
| WebSocket | Spring WebSocket (STOMP) | - |
| Mail | Spring Mail | - |
| PDF | iText 7 | 7.x |
| Docs | SpringDoc OpenAPI | 2.x |
| Frontend | Next.js | 15.x |
| UI | TailwindCSS + Shadcn UI | - |
| State | Zustand | - |
| HTTP | Axios | - |
| Charts | Recharts | - |
| AI | Gemini API | - |
| Media | Cloudinary | - |
| Build | Maven | 3.x |
