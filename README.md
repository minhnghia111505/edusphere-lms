# 🎓 EduSphere LMS

<div align="center">
  <img src="https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen?style=for-the-badge&logo=spring" />
  <img src="https://img.shields.io/badge/Java-21-orange?style=for-the-badge&logo=openjdk" />
  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-blue?style=for-the-badge&logo=typescript" />
  <img src="https://img.shields.io/badge/MySQL-8.0-blue?style=for-the-badge&logo=mysql" />
  <img src="https://img.shields.io/badge/Gemini%20AI-powered-purple?style=for-the-badge&logo=google" />
</div>

<br/>

> A modern, full-stack Learning Management System (LMS) built as a portfolio project. Features AI-powered chatbot, real-time notifications, video lessons, interactive quizzes, and PDF certificates.

---

## ✨ Features

| Feature | Description |
|---------|------------|
| 🔐 **Auth & Security** | JWT + Refresh Token, OTP email verification, forgot password |
| 📚 **Course Management** | Create, publish, manage courses with categories and levels |
| 🎬 **Lesson Player** | Video, PDF, and text content with progress tracking |
| 📝 **Quiz System** | Timed quizzes with auto-grading and detailed results |
| 🤖 **AI Chatbot** | Powered by Google Gemini — answers questions, summarizes lessons |
| 🔔 **Notifications** | Real-time WebSocket notifications + persistence |
| 🏆 **Certificates** | Auto-generated PDF certificates on course completion |
| ☁️ **Media Upload** | Cloudinary integration for images, videos, and PDFs |
| 🌙 **Dark Mode** | Full dark mode with smooth theme switching |
| 📱 **Responsive** | Mobile-first design with collapsible sidebar |

---

## 🏗 Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Spring Boot | 3.x | Main framework |
| Java | 21 | Language |
| Spring Security + JWT | — | Authentication |
| Spring Data JPA | — | ORM |
| MySQL | 8.0 | Database |
| WebSocket (STOMP) | — | Real-time notifications |
| Cloudinary | — | Media storage |
| Google Gemini API | 1.5-flash | AI chatbot |
| iText PDF | 8.x | Certificate generation |
| Swagger/OpenAPI | 3.0 | API documentation |
| Maven | 3.9 | Build tool |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 15 | React framework |
| TypeScript | 5.x | Type safety |
| TailwindCSS | 3.x | Styling |
| Shadcn UI / Radix | — | UI components |
| Zustand | 5.x | State management |
| Axios | 1.x | HTTP client |
| React Hook Form + Zod | — | Forms & validation |
| Recharts | 2.x | Charts |
| next-themes | — | Dark mode |

---

## 📁 Project Structure

```
edu_antigravity/
├── backend/                          # Spring Boot application
│   ├── src/main/java/com/edusphere/
│   │   ├── auth/                     # Authentication module
│   │   ├── course/                   # Course & enrollment
│   │   ├── lesson/                   # Lessons & progress
│   │   ├── quiz/                     # Quiz & attempts
│   │   ├── notification/             # Real-time notifications
│   │   ├── chatbot/                  # Gemini AI integration
│   │   ├── certificate/              # PDF certificate generation
│   │   ├── user/                     # User profile management
│   │   └── config/                   # Spring configs (Security, CORS, WebSocket)
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── templates/email/          # Thymeleaf email templates
│   ├── pom.xml
│   └── Dockerfile
│
├── frontend/                         # Next.js application
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/               # Auth pages (login, register, otp...)
│   │   │   └── (dashboard)/
│   │   │       └── dashboard/        # Dashboard pages
│   │   ├── components/
│   │   │   ├── ui/                   # Reusable UI components
│   │   │   └── layout/               # Sidebar, Topbar
│   │   ├── services/                 # API service modules
│   │   ├── store/                    # Zustand stores
│   │   ├── lib/                      # Utils, apiClient
│   │   ├── types/                    # TypeScript interfaces
│   │   └── providers/                # React providers
│   ├── package.json
│   └── Dockerfile
│
├── docs/
│   ├── DATABASE_SCHEMA.sql
│   ├── BACKEND_TESTING_GUIDE.md
│   └── *.md
└── docker-compose.yml
```

---

## 🚀 Quick Start

### Prerequisites

| Requirement | Version |
|------------|---------|
| Java | 21+ |
| Maven | 3.9+ |
| Node.js | 20+ |
| MySQL | 8.0+ |
| Git | Any |

### Option A: Run Locally (Development)

#### 1. Clone the repository
```bash
git clone https://github.com/yourusername/edu_antigravity.git
cd edu_antigravity
```

#### 2. Set up MySQL
```sql
CREATE DATABASE edusphere_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 3. Configure Backend
```bash
cd backend
cp .env.example .env
# Edit .env and fill in your values
```

Required `.env` values:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=edusphere_db
DB_USERNAME=root
DB_PASSWORD=your_password

JWT_SECRET=your_256_bit_secret_key_here

MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your_app_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

GEMINI_API_KEY=your_gemini_api_key
```

#### 4. Run Backend
```bash
cd backend
mvn spring-boot:run
```
✅ Backend: `http://localhost:8080`
📖 Swagger: `http://localhost:8080/swagger-ui.html`

#### 5. Configure & Run Frontend
```bash
cd frontend
cp .env.local.example .env.local
# Edit .env.local
npm install
npm run dev
```
✅ Frontend: `http://localhost:3000`

---

### Option B: Docker (Full Stack)

```bash
# 1. Copy and configure environment
cp .env.example .env
# Edit .env with your credentials

# 2. Start all services
docker-compose up -d

# 3. Check logs
docker-compose logs -f

# 4. Stop
docker-compose down
```

Services will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8080
- **Swagger**: http://localhost:8080/swagger-ui.html
- **MySQL**: localhost:3306

---

## 🔑 Default Accounts

> ⚠️ Change these immediately in production!

| Role | Email | Password |
|------|-------|---------|
| Admin | admin@edusphere.com | Admin@123 |
| Teacher | teacher@edusphere.com | Teacher@123 |
| Student | student@edusphere.com | Student@123 |

---

## 📡 API Overview

| Module | Base URL | Auth Required |
|--------|---------|--------------|
| Auth | `/api/auth/**` | Partial |
| Courses | `/api/courses/**` | Partial |
| Lessons | `/api/lessons/**` | Yes |
| Quiz | `/api/quizzes/**` | Yes |
| Notifications | `/api/notifications/**` | Yes |
| Chatbot | `/api/chatbot/**` | Yes |
| Certificates | `/api/certificates/**` | Yes |
| Users | `/api/users/**` | Yes |

Full API docs at: **http://localhost:8080/swagger-ui.html**

---

## ⚙️ Environment Variables Reference

### Backend
| Variable | Description | Example |
|---------|------------|---------|
| `DB_HOST` | MySQL host | `localhost` |
| `DB_NAME` | Database name | `edusphere_db` |
| `JWT_SECRET` | 256-bit secret | Random string |
| `MAIL_USERNAME` | Gmail address | `app@gmail.com` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary name | `mycloud` |
| `GEMINI_API_KEY` | Google AI API key | `AIzaSy...` |

### Frontend
| Variable | Description | Default |
|---------|------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend URL | `http://localhost:8080` |
| `NEXT_PUBLIC_APP_NAME` | App name | `EduSphere` |

---

## 🏛 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    EDUSPHERE SYSTEM                       │
│                                                           │
│  ┌──────────────┐    REST + JWT    ┌──────────────────┐  │
│  │  Next.js 15  │ ◄─────────────► │  Spring Boot 3   │  │
│  │  (Frontend)  │                 │  (Backend API)   │  │
│  │   Port 3000  │    WebSocket    │   Port 8080      │  │
│  └──────────────┘ ◄─────────────► └────────┬─────────┘  │
│                                            │             │
│                         ┌──────────────────┤             │
│                         ▼                  ▼             │
│                  ┌────────────┐   ┌─────────────────┐   │
│                  │  MySQL 8.0 │   │ External APIs   │   │
│                  │  Port 3306 │   │ • Cloudinary    │   │
│                  └────────────┘   │ • Gemini AI     │   │
│                                   │ • Gmail SMTP    │   │
│                                   └─────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 Database Schema

See [`docs/DATABASE_SCHEMA.sql`](docs/DATABASE_SCHEMA.sql) for the full schema.

Key tables:
- `users` — Authentication and profiles
- `courses` + `categories` — Course catalog
- `lessons` + `lesson_progress` — Content and tracking
- `enrollments` — Student-course relationships
- `quizzes` + `questions` + `answers` + `quiz_attempts` — Assessment
- `notifications` — In-app notifications
- `chat_messages` — AI conversation history
- `certificates` — Completion certificates

---

## 🧪 Testing

See [`docs/BACKEND_TESTING_GUIDE.md`](docs/BACKEND_TESTING_GUIDE.md) for full API testing instructions.

Quick test checklist:
```
✅ Backend starts on port 8080
✅ Swagger UI loads
✅ Register + Login flow works
✅ JWT token auto-refresh
✅ Course create → publish → enroll
✅ Lesson video progress tracking
✅ Quiz attempt + auto-grading
✅ Gemini AI chatbot responds
✅ Notification delivery (WebSocket)
✅ PDF certificate generation
```

---

## 🤝 Contributing

This is a personal portfolio project, but feel free to fork and customize!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

Built with ❤️ as a portfolio project

**EduSphere** — Learn Without Limits 🎓

</div>
