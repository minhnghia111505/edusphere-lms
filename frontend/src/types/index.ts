// ===================================================
// Global TypeScript types — EduSphere Frontend
// ===================================================

// ===== API Response Wrapper =====
export interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

// ===== Auth =====
export type Role = "STUDENT" | "TEACHER" | "ADMIN";

export interface User {
  id: number;
  fullName: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface UserStats {
  totalUsers: number;
  totalAdmins: number;
  totalTeachers: number;
  totalStudents: number;
  newUsersThisMonth: number;
}


export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

// ===== Course =====
export type CourseLevel  = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type CourseStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  thumbnailUrl?: string;
  price: number;
  level: CourseLevel;
  status: CourseStatus;
  teacherId: number;
  teacherName: string;
  categoryId?: number;
  categoryName?: string;
  enrollmentCount: number;
  createdAt: string;
}

export interface CourseRequest {
  title: string;
  description?: string;
  price?: number;
  level?: CourseLevel;
  categoryId?: number;
  thumbnailUrl?: string;
}

// ===== Lesson =====
export type ContentType = "VIDEO" | "PDF" | "TEXT";

export interface Lesson {
  id: number;
  courseId: number;
  title: string;
  description?: string;
  contentType: ContentType;
  videoUrl?: string;
  pdfUrl?: string;
  textContent?: string;
  duration: number;
  orderNumber: number;
  isFree: boolean;
  isCompleted: boolean;
  watchedSeconds: number;
  createdAt: string;
}

// ===== Enrollment =====
export interface Enrollment {
  id: number;
  course: Course;
  progress: number;
  enrolledAt: string;
  completedAt?: string;
}

// ===== Quiz =====
export type QuestionType = "SINGLE_CHOICE" | "MULTIPLE_CHOICE";

export interface Answer {
  id: number;
  content: string;
  isCorrect?: boolean; // Only visible to teachers
}

export interface Question {
  id: number;
  content: string;
  type: QuestionType;
  points: number;
  orderNumber: number;
  answers: Answer[];
}

export interface Quiz {
  id: number;
  title: string;
  description?: string;
  timeLimit?: number;
  passScore: number;
  courseId: number;
  lessonId?: number;
}

export interface QuizAttempt {
  id: number;
  quizId: number;
  score: number;
  passed: boolean;
  startedAt: string;
  submittedAt?: string;
}

export interface QuizResultResponse {
  attemptId: number;
  quizId: number;
  quizTitle: string;
  score: number;
  passed: boolean;
  passScore: number;
  totalQuestions: number;
  correctAnswers: number;
  submittedAt: string;
  questionResults: {
    questionId: number;
    questionContent: string;
    isCorrect: boolean;
    correctAnswerIds: number[];
    selectedAnswerIds: number[];
  }[];
}

// ===== Notification =====
export type NotificationType = "COURSE" | "QUIZ" | "SYSTEM" | "CERTIFICATE";

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  referenceId?: number;
  referenceType?: string;
  createdAt: string;
}

// ===== Certificate =====
export interface Certificate {
  id: number;
  certificateUrl: string;
  issuedAt: string;
  course: {
    id: number;
    title: string;
    teacherName: string;
  };
}

// ===== Chatbot =====
export interface ChatMessage {
  id: number;
  sessionId: string;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
}

export interface ChatResponse {
  sessionId: string;
  message: string;
  role: "ASSISTANT";
  createdAt: string;
}

// ===== Learning Path =====

export interface LearningPathCourseItem {
  courseId: number;
  courseTitle: string;
  courseThumbnailUrl?: string;
  teacherName: string;
  orderNumber: number;
  isEnrolled: boolean;
  isCompleted: boolean;
  progressPercent: number;
}

export interface LearningPath {
  id: number;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  isPublished: boolean;
  creatorId: number;
  creatorName: string;
  totalCourses: number;
  createdAt: string;
  progressPercent?: number;
  completedCourses?: number;
  courses: LearningPathCourseItem[];
}

export interface LearningPathRequest {
  title: string;
  description?: string;
  thumbnailUrl?: string;
  isPublished?: boolean;
  courseIds?: number[];
}

// ===== Payment / Orders =====

export type OrderStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export interface OrderResponse {
  id: number;
  courseId: number;
  courseTitle: string;
  courseThumbnailUrl?: string;
  amount: number;
  status: OrderStatus;
  vnpTxnRef: string;
  createdAt: string;
  paidAt?: string;
}
