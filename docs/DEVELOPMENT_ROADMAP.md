# DEVELOPMENT ROADMAP — EduSphere LMS

## Project Overview
**EduSphere** — Portfolio LMS project  
**Developer**: 1 person  
**Estimated duration**: 8–10 weeks  
**Goal**: Clean, production-style portfolio project

---

## Phase 1 — Foundation & Auth (Week 1–2)

### Backend
- [x] Project initialization (Spring Boot 3, Java 21)
- [x] Database schema design & setup
- [x] Package structure setup
- [ ] User entity, Role enum
- [ ] JWT Authentication (login, register, refresh token)
- [ ] Email OTP (forgot password, verify email)
- [ ] Global exception handling
- [ ] Swagger OpenAPI setup

### Frontend
- [ ] Next.js 15 project initialization
- [ ] TailwindCSS + Shadcn UI setup
- [ ] Axios API client setup
- [ ] Zustand auth store
- [ ] Login page
- [ ] Register page
- [ ] OTP verification page
- [ ] Forgot/Reset password page
- [ ] Route protection (middleware)

**Milestone**: Full authentication flow working ✅

---

## Phase 2 — Core Modules (Week 3–4)

### Backend
- [ ] Category & Course entity, repository, service, controller
- [ ] Course CRUD (create, update, delete, publish)
- [ ] Course search & pagination
- [ ] Lesson entity, repository, service, controller
- [ ] Lesson ordering
- [ ] Cloudinary integration (upload image, video, PDF)
- [ ] Enrollment system

### Frontend
- [ ] Dashboard layout (Sidebar + Header)
- [ ] Admin/Teacher/Student dashboard
- [ ] Course list page (with search, filter)
- [ ] Course detail page
- [ ] Create/Edit course form
- [ ] Lesson management

**Milestone**: Courses & Lessons fully functional ✅

---

## Phase 3 — Quiz & Progress (Week 5)

### Backend
- [ ] Quiz entity, Question, Answer, QuizAttempt
- [ ] Quiz CRUD (teacher)
- [ ] Quiz attempt flow (student)
- [ ] Auto grading & score calculation
- [ ] Lesson progress tracking
- [ ] Certificate generation (PDF)

### Frontend
- [ ] Quiz page (take quiz)
- [ ] Quiz result page
- [ ] Progress tracking UI
- [ ] Certificate download

**Milestone**: Quiz system & progress tracking working ✅

---

## Phase 4 — Notifications & AI (Week 6)

### Backend
- [ ] WebSocket configuration
- [ ] Notification entity, service, controller
- [ ] Real-time notification dispatch
- [ ] Gemini AI integration
- [ ] AI chatbot endpoint
- [ ] Lesson summary AI feature

### Frontend
- [ ] Notification bell (dropdown)
- [ ] Real-time notification UI
- [ ] Floating AI chatbot widget
- [ ] Lesson video player
- [ ] PDF viewer

**Milestone**: Notifications & AI chatbot working ✅

---

## Phase 5 — Polish & Deployment (Week 7–8)

### Frontend Polish
- [ ] Loading skeleton components
- [ ] Empty state components
- [ ] Error pages (404, 500)
- [ ] Dark mode improvements
- [ ] Mobile responsive improvements
- [ ] Recharts analytics dashboard

### Backend Polish
- [ ] API response consistency review
- [ ] Pagination on all list endpoints
- [ ] Input validation review
- [ ] Logging improvements

### DevOps
- [ ] Dockerfile (backend)
- [ ] docker-compose.yml (backend + MySQL)
- [ ] Environment variables setup
- [ ] README documentation

**Milestone**: Project complete & deployment-ready ✅

---

## API Endpoints Overview

### Auth
| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| POST | /api/auth/refresh-token | Refresh token |
| POST | /api/auth/forgot-password | Forgot password |
| POST | /api/auth/verify-otp | Verify OTP |
| POST | /api/auth/reset-password | Reset password |

### Course
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | /api/courses | List courses (paginated) |
| GET | /api/courses/{id} | Get course detail |
| POST | /api/courses | Create course |
| PUT | /api/courses/{id} | Update course |
| DELETE | /api/courses/{id} | Delete course |
| POST | /api/courses/{id}/publish | Publish course |
| POST | /api/courses/{id}/enroll | Enroll in course |

### Lesson
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | /api/courses/{courseId}/lessons | List lessons |
| POST | /api/courses/{courseId}/lessons | Create lesson |
| PUT | /api/lessons/{id} | Update lesson |
| DELETE | /api/lessons/{id} | Delete lesson |
| POST | /api/lessons/{id}/progress | Update progress |

### Quiz
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | /api/quizzes/{id} | Get quiz |
| POST | /api/quizzes | Create quiz |
| POST | /api/quizzes/{id}/attempt | Start attempt |
| POST | /api/quizzes/{id}/submit | Submit attempt |

### Notification
| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | /api/notifications | Get notifications |
| PUT | /api/notifications/{id}/read | Mark as read |
| PUT | /api/notifications/read-all | Mark all as read |

### AI Chatbot
| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | /api/chatbot/message | Send message |
| GET | /api/chatbot/history | Get chat history |
| POST | /api/chatbot/summarize/{lessonId} | Summarize lesson |

### Certificate
| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | /api/certificates/generate/{courseId} | Generate PDF |
| GET | /api/certificates/download/{id} | Download PDF |

---

## Technology Decisions Log

| Decision | Reason |
|----------|--------|
| Modular Monolith vs Microservices | Portfolio scale — simpler to develop, deploy, demonstrate |
| JWT vs Session | Stateless, works well with Next.js frontend |
| MySQL vs PostgreSQL | More familiar, widely used, good for portfolio |
| Zustand vs Redux | Simpler API, less boilerplate, sufficient for this scale |
| Shadcn UI vs custom | Fast to build, professional look, customizable |
| Gemini vs OpenAI | Free tier available, Google ecosystem |
| iText 7 vs Apache PDFBox | Better API for certificate generation |
