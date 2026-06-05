# PROJECT STRUCTURE — EduSphere LMS

## Root Structure

```
edu_antigravity/
├── backend/                    ← Spring Boot 3 Backend
├── frontend/                   ← Next.js 15 Frontend
├── docs/                       ← Project documentation
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── DEVELOPMENT_ROADMAP.md
│   ├── PROJECT_STRUCTURE.md
│   ├── DATABASE_DESIGN.md
│   └── DATABASE_SCHEMA.sql
├── docker-compose.yml          ← Docker orchestration
└── README.md                   ← Project overview
```

---

## Backend Structure

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/edusphere/
│   │   │   ├── EduSphereApplication.java        ← Main class
│   │   │   │
│   │   │   ├── auth/                            ← Authentication module
│   │   │   │   ├── entity/
│   │   │   │   │   ├── User.java
│   │   │   │   │   └── RefreshToken.java
│   │   │   │   ├── enums/
│   │   │   │   │   └── Role.java
│   │   │   │   ├── dto/
│   │   │   │   │   ├── request/
│   │   │   │   │   │   ├── LoginRequest.java
│   │   │   │   │   │   ├── RegisterRequest.java
│   │   │   │   │   │   └── RefreshTokenRequest.java
│   │   │   │   │   └── response/
│   │   │   │   │       ├── AuthResponse.java
│   │   │   │   │       └── UserResponse.java
│   │   │   │   ├── repository/
│   │   │   │   │   ├── UserRepository.java
│   │   │   │   │   └── RefreshTokenRepository.java
│   │   │   │   ├── service/
│   │   │   │   │   └── AuthService.java
│   │   │   │   └── controller/
│   │   │   │       └── AuthController.java
│   │   │   │
│   │   │   ├── otp/                             ← OTP / Email module
│   │   │   │   ├── entity/
│   │   │   │   │   └── Otp.java
│   │   │   │   ├── enums/
│   │   │   │   │   └── OtpType.java
│   │   │   │   ├── repository/
│   │   │   │   │   └── OtpRepository.java
│   │   │   │   └── service/
│   │   │   │       ├── OtpService.java
│   │   │   │       └── EmailService.java
│   │   │   │
│   │   │   ├── course/                          ← Course module
│   │   │   │   ├── entity/
│   │   │   │   │   ├── Course.java
│   │   │   │   │   ├── Category.java
│   │   │   │   │   └── Enrollment.java
│   │   │   │   ├── enums/
│   │   │   │   │   ├── CourseStatus.java
│   │   │   │   │   └── CourseLevel.java
│   │   │   │   ├── dto/
│   │   │   │   │   ├── request/
│   │   │   │   │   │   └── CourseRequest.java
│   │   │   │   │   └── response/
│   │   │   │   │       ├── CourseResponse.java
│   │   │   │   │       └── CourseDetailResponse.java
│   │   │   │   ├── repository/
│   │   │   │   │   ├── CourseRepository.java
│   │   │   │   │   ├── CategoryRepository.java
│   │   │   │   │   └── EnrollmentRepository.java
│   │   │   │   ├── service/
│   │   │   │   │   └── CourseService.java
│   │   │   │   └── controller/
│   │   │   │       └── CourseController.java
│   │   │   │
│   │   │   ├── lesson/                          ← Lesson module
│   │   │   │   ├── entity/
│   │   │   │   │   ├── Lesson.java
│   │   │   │   │   └── LessonProgress.java
│   │   │   │   ├── enums/
│   │   │   │   │   └── ContentType.java
│   │   │   │   ├── dto/
│   │   │   │   │   ├── request/
│   │   │   │   │   │   └── LessonRequest.java
│   │   │   │   │   └── response/
│   │   │   │   │       └── LessonResponse.java
│   │   │   │   ├── repository/
│   │   │   │   │   ├── LessonRepository.java
│   │   │   │   │   └── LessonProgressRepository.java
│   │   │   │   ├── service/
│   │   │   │   │   └── LessonService.java
│   │   │   │   └── controller/
│   │   │   │       └── LessonController.java
│   │   │   │
│   │   │   ├── quiz/                            ← Quiz module
│   │   │   │   ├── entity/
│   │   │   │   │   ├── Quiz.java
│   │   │   │   │   ├── Question.java
│   │   │   │   │   ├── Answer.java
│   │   │   │   │   ├── QuizAttempt.java
│   │   │   │   │   └── QuizAttemptAnswer.java
│   │   │   │   ├── enums/
│   │   │   │   │   └── QuestionType.java
│   │   │   │   ├── dto/
│   │   │   │   │   ├── request/
│   │   │   │   │   │   ├── QuizRequest.java
│   │   │   │   │   │   └── QuizSubmitRequest.java
│   │   │   │   │   └── response/
│   │   │   │   │       ├── QuizResponse.java
│   │   │   │   │       └── QuizResultResponse.java
│   │   │   │   ├── repository/
│   │   │   │   │   ├── QuizRepository.java
│   │   │   │   │   ├── QuestionRepository.java
│   │   │   │   │   ├── AnswerRepository.java
│   │   │   │   │   └── QuizAttemptRepository.java
│   │   │   │   ├── service/
│   │   │   │   │   └── QuizService.java
│   │   │   │   └── controller/
│   │   │   │       └── QuizController.java
│   │   │   │
│   │   │   ├── notification/                    ← Notification module
│   │   │   │   ├── entity/
│   │   │   │   │   └── Notification.java
│   │   │   │   ├── enums/
│   │   │   │   │   └── NotificationType.java
│   │   │   │   ├── dto/
│   │   │   │   │   └── response/
│   │   │   │   │       └── NotificationResponse.java
│   │   │   │   ├── repository/
│   │   │   │   │   └── NotificationRepository.java
│   │   │   │   ├── service/
│   │   │   │   │   └── NotificationService.java
│   │   │   │   └── controller/
│   │   │   │       └── NotificationController.java
│   │   │   │
│   │   │   ├── chatbot/                         ← AI Chatbot module
│   │   │   │   ├── entity/
│   │   │   │   │   └── ChatMessage.java
│   │   │   │   ├── dto/
│   │   │   │   │   ├── request/
│   │   │   │   │   │   └── ChatRequest.java
│   │   │   │   │   └── response/
│   │   │   │   │       └── ChatResponse.java
│   │   │   │   ├── repository/
│   │   │   │   │   └── ChatMessageRepository.java
│   │   │   │   ├── service/
│   │   │   │   │   └── ChatbotService.java
│   │   │   │   └── controller/
│   │   │   │       └── ChatbotController.java
│   │   │   │
│   │   │   ├── certificate/                     ← Certificate module
│   │   │   │   ├── entity/
│   │   │   │   │   └── Certificate.java
│   │   │   │   ├── dto/
│   │   │   │   │   └── response/
│   │   │   │   │       └── CertificateResponse.java
│   │   │   │   ├── repository/
│   │   │   │   │   └── CertificateRepository.java
│   │   │   │   ├── service/
│   │   │   │   │   └── CertificateService.java
│   │   │   │   └── controller/
│   │   │   │       └── CertificateController.java
│   │   │   │
│   │   │   ├── common/                          ← Shared utilities
│   │   │   │   ├── dto/
│   │   │   │   │   └── ApiResponse.java
│   │   │   │   ├── dto/
│   │   │   │   │   └── PageResponse.java
│   │   │   │   └── utils/
│   │   │   │       └── AppUtils.java
│   │   │   │
│   │   │   ├── config/                          ← Configuration
│   │   │   │   ├── CloudinaryConfig.java
│   │   │   │   ├── WebSocketConfig.java
│   │   │   │   ├── CorsConfig.java
│   │   │   │   └── OpenApiConfig.java
│   │   │   │
│   │   │   ├── security/                        ← Security
│   │   │   │   ├── JwtUtils.java
│   │   │   │   ├── JwtAuthenticationFilter.java
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   └── UserDetailsServiceImpl.java
│   │   │   │
│   │   │   └── exception/                       ← Exception handling
│   │   │       ├── GlobalExceptionHandler.java
│   │   │       ├── ResourceNotFoundException.java
│   │   │       ├── BadRequestException.java
│   │   │       ├── UnauthorizedException.java
│   │   │       └── ForbiddenException.java
│   │   │
│   │   └── resources/
│   │       ├── application.yml                  ← App config
│   │       ├── application-dev.yml              ← Dev config
│   │       └── templates/
│   │           ├── email-otp.html               ← Email template
│   │           └── certificate-template.html    ← PDF template
│   │
│   └── test/
│       └── java/com/edusphere/
│           └── auth/
│               └── AuthServiceTest.java
│
├── pom.xml                                      ← Maven dependencies
├── Dockerfile                                   ← Docker build
├── .env.example                                 ← Environment template
└── README_BACKEND.md                            ← Backend docs
```

---

## Frontend Structure

```
frontend/
├── src/
│   ├── app/                                     ← Next.js App Router
│   │   ├── (auth)/                              ← Auth route group
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   ├── verify-otp/
│   │   │   │   └── page.tsx
│   │   │   ├── forgot-password/
│   │   │   │   └── page.tsx
│   │   │   └── reset-password/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (dashboard)/                         ← Protected route group
│   │   │   ├── layout.tsx                       ← Dashboard layout
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx
│   │   │   ├── courses/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── create/
│   │   │   │       └── page.tsx
│   │   │   ├── lessons/
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   ├── quizzes/
│   │   │   │   ├── [id]/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── [id]/result/
│   │   │   │       └── page.tsx
│   │   │   ├── certificates/
│   │   │   │   └── page.tsx
│   │   │   └── profile/
│   │   │       └── page.tsx
│   │   │
│   │   ├── api/                                 ← Next.js API routes (if needed)
│   │   ├── layout.tsx                           ← Root layout
│   │   ├── page.tsx                             ← Landing page
│   │   ├── not-found.tsx                        ← 404 page
│   │   └── error.tsx                            ← Error boundary
│   │
│   ├── components/                              ← Reusable components
│   │   ├── ui/                                  ← Shadcn UI components
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   └── DashboardLayout.tsx
│   │   ├── common/
│   │   │   ├── LoadingSkeleton.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorMessage.tsx
│   │   │   └── Pagination.tsx
│   │   ├── course/
│   │   │   ├── CourseCard.tsx
│   │   │   ├── CourseForm.tsx
│   │   │   └── EnrollButton.tsx
│   │   ├── lesson/
│   │   │   ├── VideoPlayer.tsx
│   │   │   └── PDFViewer.tsx
│   │   ├── quiz/
│   │   │   ├── QuizQuestion.tsx
│   │   │   └── QuizResult.tsx
│   │   ├── notification/
│   │   │   └── NotificationBell.tsx
│   │   └── chatbot/
│   │       └── ChatbotWidget.tsx
│   │
│   ├── services/                                ← Axios API services
│   │   ├── api.ts                               ← Axios instance
│   │   ├── authService.ts
│   │   ├── courseService.ts
│   │   ├── lessonService.ts
│   │   ├── quizService.ts
│   │   ├── notificationService.ts
│   │   ├── chatbotService.ts
│   │   └── certificateService.ts
│   │
│   ├── store/                                   ← Zustand stores
│   │   ├── authStore.ts
│   │   ├── courseStore.ts
│   │   └── notificationStore.ts
│   │
│   ├── hooks/                                   ← Custom hooks
│   │   ├── useAuth.ts
│   │   ├── useCourses.ts
│   │   ├── useWebSocket.ts
│   │   └── useDebounce.ts
│   │
│   ├── providers/                               ← Context providers
│   │   └── Providers.tsx
│   │
│   ├── types/                                   ← TypeScript types
│   │   ├── auth.types.ts
│   │   ├── course.types.ts
│   │   ├── lesson.types.ts
│   │   ├── quiz.types.ts
│   │   └── common.types.ts
│   │
│   ├── lib/                                     ← Utility functions
│   │   └── utils.ts
│   │
│   └── middleware.ts                            ← Next.js middleware (route guard)
│
├── public/                                      ← Static assets
│   └── images/
│
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── .env.local                                   ← Local env vars
├── .env.example
└── README_FRONTEND.md
```

---

## Docs Structure

```
docs/
├── SYSTEM_ARCHITECTURE.md    ← Architecture overview
├── DEVELOPMENT_ROADMAP.md    ← Project roadmap
├── PROJECT_STRUCTURE.md      ← This file
├── DATABASE_DESIGN.md        ← DB design & ERD
├── DATABASE_SCHEMA.sql       ← SQL schema
├── README_BACKEND.md         ← Backend setup guide
├── README_FRONTEND.md        ← Frontend setup guide
├── BACKEND_TESTING_GUIDE.md  ← API testing guide
└── DEPLOYMENT_GUIDE.md       ← Deploy to production
```
