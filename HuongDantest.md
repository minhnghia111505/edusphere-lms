# 🎓 Hướng Dẫn Chạy Thử EduSphere LMS

## 1. Tài Khoản — Cách Tạo

Hệ thống có **3 role**: `STUDENT`, `TEACHER`, `ADMIN`

> [!IMPORTANT]
> Khi đăng ký qua giao diện (http://localhost:3000), tài khoản **luôn được tạo với role `STUDENT`**.
> Để có tài khoản `TEACHER` hoặc `ADMIN`, bạn phải **đổi role trực tiếp trong database**.

### Bước 1 — Tạo tài khoản Student (qua UI)

Truy cập: **http://localhost:3000/register**

| Tài khoản | Email | Mật khẩu |
|-----------|-------|-----------|
| Student 1 | `student1@test.com` | `Test@123456` |
| Student 2 | `student2@test.com` | `Test@123456` |

### Bước 2 — Tạo tài khoản Teacher & Admin (qua database)

Sau khi đăng ký Student xong, tạo thêm tài khoản rồi **đổi role trong MySQL**:

1. Đăng ký tài khoản `teacher@test.com` và `admin@test.com` qua UI
2. Mở MySQL (hoặc dùng lệnh dưới) và chạy SQL:

```sql
-- Nâng teacher lên role TEACHER
UPDATE users SET role = 'TEACHER' WHERE email = 'teacher@test.com';

-- Nâng admin lên role ADMIN  
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@test.com';
```

**Chạy bằng PowerShell:**
```powershell
mysql -u root -pNghia111505! edusphere_db -e "UPDATE users SET role='TEACHER' WHERE email='teacher@test.com'; UPDATE users SET role='ADMIN' WHERE email='admin@test.com';"
```

---

## 2. Chức Năng Theo Role

### 👤 STUDENT — Học sinh
| Chức năng | Đường dẫn | Mô tả |
|-----------|-----------|-------|
| Trang chủ dashboard | `/dashboard` | Xem thống kê cá nhân |
| Duyệt khóa học | `/dashboard/courses` | Xem danh sách khóa học |
| Đăng ký khóa học | `/dashboard/courses/[id]` | Enroll vào khóa học |
| Học bài | `/dashboard/learning/[id]` | Xem bài học & video |
| Làm quiz | `/dashboard/quiz/[id]` | Làm bài kiểm tra |
| Chứng chỉ | `/dashboard/certificates` | Xem chứng chỉ đã đạt |
| Chatbot AI | `/dashboard/chatbot` | Hỏi đáp với AI Gemini |
| Thông báo | `/dashboard/notifications` | Xem thông báo |
| Hồ sơ | `/dashboard/profile` | Chỉnh sửa thông tin cá nhân |

### 👨‍🏫 TEACHER — Giáo viên
Có tất cả quyền của **STUDENT**, thêm:

| Chức năng | Đường dẫn | Mô tả |
|-----------|-----------|-------|
| Quản lý | `/dashboard/manage` | Trang quản lý của teacher |
| Tạo khóa học | `/dashboard/courses/create` | Tạo khóa học mới |
| Tạo bài học | `/dashboard/lessons/[id]` | Thêm lesson vào course |
| Tạo quiz | `/dashboard/quiz/create` | Tạo bài kiểm tra |

### 🔑 ADMIN — Quản trị viên
Có tất cả quyền, thêm:

| Chức năng | Mô tả |
|-----------|-------|
| Quản lý users | Xem/sửa/xóa tài khoản |
| Quản lý toàn bộ courses | Duyệt, xóa khóa học |
| Xem thống kê hệ thống | Báo cáo tổng thể |

---

## 3. Luồng Test Cơ Bản (Quick Start)

### Luồng Test STUDENT
```
1. Vào http://localhost:3000 → Đăng ký tài khoản
2. Đăng nhập → Vào Dashboard
3. Vào "Courses" → Chọn 1 khóa học → Enroll
4. Vào "Learning" → Xem bài học
5. Làm Quiz nếu có
6. Thử Chat với Chatbot AI
7. Xem Chứng chỉ nếu hoàn thành khóa học
```

### Luồng Test TEACHER
```
1. Đăng nhập với tài khoản teacher@test.com
2. Vào "Manage" → Tạo Course mới (thêm tiêu đề, mô tả, ảnh)
3. Thêm Lessons vào course
4. Tạo Quiz cho course
5. Publish course
```

### Luồng Test Quên Mật Khẩu
```
1. Vào http://localhost:3000/forgot-password
2. Nhập email → Nhận OTP qua Gmail
3. Nhập OTP → Đặt mật khẩu mới
```

---

## 4. API Docs (Swagger)

Xem toàn bộ API tại: **http://localhost:8080/swagger-ui/index.html**

Các nhóm API chính:
- `Authentication` — Đăng ký/đăng nhập/logout
- `Courses` — CRUD khóa học
- `Lessons` — Quản lý bài học  
- `Quiz` — Bài kiểm tra
- `Certificates` — Chứng chỉ
- `Chatbot` — AI Gemini
- `Notifications` — Thông báo
- `Users` — Thông tin người dùng

> [!TIP]
> Trong Swagger, bấm **"Authorize"** (🔓) ở góc trên phải, nhập `Bearer <access_token>` để test các API cần đăng nhập.
