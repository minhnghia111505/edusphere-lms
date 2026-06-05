# 🚀 HƯỚNG DẪN THIẾT LẬP VÀ CHẠY DỰ ÁN EDUSPHERE

---

## 📋 MỤC LỤC

1. [Yêu cầu cài đặt](#1-yêu-cầu-cài-đặt)
2. [Lấy mã nguồn](#2-lấy-mã-nguồn)
3. [Cấu hình môi trường](#3-cấu-hình-môi-trường)
4. [Thiết lập MySQL](#4-thiết-lập-mysql)
5. [Chạy Backend](#5-chạy-backend)
6. [Chạy Frontend](#6-chạy-frontend)
7. [Kiểm tra hệ thống](#7-kiểm-tra-hệ-thống)
8. [Chạy bằng Docker (tuỳ chọn)](#8-chạy-bằng-docker-tuỳ-chọn)
9. [Lấy API Keys](#9-lấy-api-keys)
10. [Xử lý lỗi thường gặp](#10-xử-lý-lỗi-thường-gặp)

---

## 1. Yêu cầu cài đặt

Trước tiên hãy đảm bảo máy bạn đã cài đặt đầy đủ các công cụ sau:

| Công cụ | Phiên bản tối thiểu | Link tải |
|---------|-------------------|----------|
| **Java JDK** | 21+ | https://adoptium.net |
| **Maven** | 3.9+ | https://maven.apache.org/download.cgi |
| **Node.js** | 20+ | https://nodejs.org |
| **MySQL** | 8.0+ | https://dev.mysql.com/downloads/mysql |
| **Git** | Bất kỳ | https://git-scm.com |

### Kiểm tra đã cài đặt chưa

Mở **Command Prompt** hoặc **PowerShell** và chạy các lệnh sau:

```bash
java -version
# Kết quả mong đợi: openjdk version "21.x.x" ...

mvn -version
# Kết quả mong đợi: Apache Maven 3.9.x ...

node -version
# Kết quả mong đợi: v20.x.x

npm -version
# Kết quả mong đợi: 10.x.x

mysql --version
# Kết quả mong đợi: mysql  Ver 8.x ...
```

> ⚠️ **Nếu lệnh nào không chạy được**, hãy cài đặt công cụ đó trước rồi mới tiếp tục.

---

## 2. Lấy mã nguồn

### Cách A: Clone từ Git
```bash
git clone https://github.com/yourusername/edu_antigravity.git
cd edu_antigravity
```

### Cách B: Đã có sẵn thư mục
Dự án đang ở thư mục:
```
d:\YEAR 3\ky 4\PROJECT_CA_NHAN\PROJECT LOP HOC\edu_antigravity\
```

Mở **PowerShell** và điều hướng đến thư mục:
```powershell
cd "d:\YEAR 3\ky 4\PROJECT_CA_NHAN\PROJECT LOP HOC\edu_antigravity"
```

---

## 3. Cấu hình môi trường

### 3.1 Tạo file `.env` cho Backend

Trong thư mục gốc, sao chép file mẫu:

```powershell
# Trong thư mục gốc edu_antigravity
copy .env.example .env
```

Sau đó mở file `.env` bằng **Notepad** hoặc **VS Code** và điền thông tin:

```env
# ===== Database =====
DB_HOST=localhost
DB_PORT=3306
DB_NAME=edusphere_db
DB_USERNAME=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD       # <-- Điền mật khẩu MySQL của bạn

# ===== JWT =====
JWT_SECRET=edusphere_super_secret_key_2024_portfolio_project_secure

# ===== Email (Gmail) =====
MAIL_USERNAME=your_email@gmail.com    # <-- Gmail của bạn
MAIL_PASSWORD=xxxx xxxx xxxx xxxx    # <-- App Password (xem mục 9.1)

# ===== Cloudinary =====
CLOUDINARY_CLOUD_NAME=your_cloud_name # <-- Xem mục 9.2
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# ===== Gemini AI =====
GEMINI_API_KEY=your_gemini_key        # <-- Xem mục 9.3

# ===== Các giá trị mặc định (giữ nguyên) =====
SERVER_PORT=8080
CORS_ORIGINS=http://localhost:3000
JWT_ACCESS_EXPIRATION=900000
JWT_REFRESH_EXPIRATION=604800000
```

### 3.2 Tạo file `.env.local` cho Frontend

```powershell
cd frontend
copy .env.local.example .env.local
# Nếu không có file example thì tạo mới:
echo NEXT_PUBLIC_API_URL=http://localhost:8080 > .env.local
```

Nội dung file `frontend\.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_APP_NAME=EduSphere
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 4. Thiết lập MySQL

### 4.1 Khởi động MySQL

**Cách 1 — MySQL Workbench** (giao diện đồ họa):
1. Mở **MySQL Workbench**
2. Kết nối đến `localhost:3306` bằng tài khoản `root`

**Cách 2 — Command Line**:
```powershell
# Đăng nhập vào MySQL
mysql -u root -p
# Nhập mật khẩu khi được hỏi
```

### 4.2 Tạo Database

Sau khi đăng nhập vào MySQL, chạy lệnh:

```sql
-- Tạo database
CREATE DATABASE edusphere_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Kiểm tra đã tạo thành công
SHOW DATABASES;

-- Thoát MySQL
EXIT;
```

> ✅ **Không cần tạo bảng thủ công!** Spring Boot JPA sẽ tự tạo tất cả các bảng khi khởi động lần đầu (`spring.jpa.hibernate.ddl-auto=update`).

---

## 5. Chạy Backend

### 5.1 Mở terminal mới cho Backend

```powershell
cd "d:\YEAR 3\ky 4\PROJECT_CA_NHAN\PROJECT LOP HOC\edu_antigravity\backend"
```

### 5.2 Cài đặt dependencies và chạy

```powershell
# Cài đặt dependencies (lần đầu sẽ mất vài phút do tải về)
mvn clean install -DskipTests

# Chạy ứng dụng
mvn spring-boot:run
```

### 5.3 Chờ Backend khởi động

Bạn sẽ thấy log như sau trong terminal:

```
  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/

 :: Spring Boot ::                (v3.x.x)

...
...
✅ Started EduSphereApplication in 8.xxx seconds
```

> ⏱️ **Lần đầu chạy** có thể mất **1-3 phút** để Maven tải thư viện.

### 5.4 Kiểm tra Backend hoạt động

Mở trình duyệt và truy cập:

```
http://localhost:8080/swagger-ui.html
```

Nếu thấy trang Swagger UI → ✅ **Backend đang hoạt động tốt!**

---

## 6. Chạy Frontend

### 6.1 Mở terminal MỚI (KHÔNG đóng terminal backend)

```powershell
cd "d:\YEAR 3\ky 4\PROJECT_CA_NHAN\PROJECT LOP HOC\edu_antigravity\frontend"
```

### 6.2 Cài đặt dependencies

```powershell
# Lần đầu: cài đặt tất cả thư viện Node.js
npm install
```

> ⏱️ Bước này mất khoảng **2-5 phút** lần đầu.

### 6.3 Chạy Frontend

```powershell
npm run dev
```

Bạn sẽ thấy:

```
  ▲ Next.js 15.x.x
  - Local:        http://localhost:3000
  - Environments: .env.local

 ✓ Starting...
 ✓ Ready in 2.1s
```

### 6.4 Kiểm tra Frontend hoạt động

Mở trình duyệt và truy cập:

```
http://localhost:3000
```

Nếu thấy trang đăng nhập EduSphere → ✅ **Frontend đang hoạt động!**

---

## 7. Kiểm tra hệ thống

### 7.1 Tài khoản mặc định để đăng nhập

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| **Admin** | admin@edusphere.com | Admin@123 |
| **Teacher** | teacher@edusphere.com | Teacher@123 |
| **Student** | student@edusphere.com | Student@123 |

> ⚠️ Các tài khoản này cần được tạo thủ công lần đầu qua API hoặc trực tiếp trong database. Xem bước 7.2.

### 7.2 Tạo tài khoản Admin lần đầu

**Cách 1 — Qua Swagger UI:**

1. Mở http://localhost:8080/swagger-ui.html
2. Tìm endpoint `POST /api/auth/register`
3. Click **Try it out** và điền:

```json
{
  "fullName": "Admin EduSphere",
  "email": "admin@edusphere.com",
  "password": "Admin@123"
}
```

4. Click **Execute**

**Cách 2 — Cập nhật role trong MySQL:**

Sau khi đăng ký, vào MySQL và chạy:
```sql
USE edusphere_db;
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@edusphere.com';
```

**Cách 3 — Dùng trực tiếp trang Register:**

1. Vào http://localhost:3000/register
2. Đăng ký tài khoản bình thường
3. Cập nhật role trong MySQL như Cách 2

### 7.3 Kiểm tra các tính năng chính

```
✅ Truy cập http://localhost:3000 → Thấy trang đăng nhập
✅ Đăng ký tài khoản mới → Nhận email OTP
✅ Đăng nhập → Vào được Dashboard
✅ Xem danh sách khóa học
✅ Tạo khóa học (tài khoản Teacher/Admin)
✅ Nhắn tin với AI Chatbot
✅ Xem thông báo
```

---

## 8. Chạy bằng Docker (tuỳ chọn)

> 💡 Cách này tiện lợi hơn nhưng cần cài Docker Desktop trước.

### 8.1 Cài Docker Desktop

Tải tại: https://www.docker.com/products/docker-desktop

### 8.2 Tạo file `.env`

```powershell
cd "d:\YEAR 3\ky 4\PROJECT_CA_NHAN\PROJECT LOP HOC\edu_antigravity"
copy .env.example .env
# Điền thông tin vào .env như hướng dẫn ở mục 3
```

### 8.3 Khởi động toàn bộ hệ thống

```powershell
# Trong thư mục gốc edu_antigravity
docker-compose up -d
```

Lần đầu chạy sẽ mất **5-15 phút** để build image.

### 8.4 Kiểm tra trạng thái

```powershell
docker-compose ps
```

Kết quả mong đợi:
```
NAME                  STATUS          PORTS
edusphere-mysql       running         0.0.0.0:3306->3306/tcp
edusphere-backend     running         0.0.0.0:8080->8080/tcp
edusphere-frontend    running         0.0.0.0:3000->3000/tcp
```

### 8.5 Xem logs

```powershell
# Xem log tất cả services
docker-compose logs -f

# Chỉ xem log backend
docker-compose logs -f backend

# Chỉ xem log frontend
docker-compose logs -f frontend
```

### 8.6 Dừng Docker

```powershell
docker-compose down
```

---

## 9. Lấy API Keys

### 9.1 Gmail App Password (cho chức năng gửi Email/OTP)

1. Đăng nhập vào Gmail: https://mail.google.com
2. Vào **Cài đặt tài khoản Google** → **Bảo mật**
3. Bật **Xác minh 2 bước** (nếu chưa bật)
4. Tìm **Mật khẩu ứng dụng** (App Passwords)
5. Chọn **Mail** → **Windows Computer** → **Tạo**
6. Sao chép mật khẩu 16 ký tự (dạng: `xxxx xxxx xxxx xxxx`)
7. Dán vào `MAIL_PASSWORD` trong file `.env`

> ⚠️ Đây là App Password riêng, **KHÔNG phải** mật khẩu Gmail thông thường!

### 9.2 Cloudinary (cho upload ảnh/video)

1. Đăng ký miễn phí tại: https://cloudinary.com
2. Sau khi đăng nhập, vào **Dashboard**
3. Sao chép:
   - **Cloud Name** → `CLOUDINARY_CLOUD_NAME`
   - **API Key** → `CLOUDINARY_API_KEY`
   - **API Secret** → `CLOUDINARY_API_SECRET`

> 💡 Cloudinary free tier cho **25GB storage** và **25GB bandwidth/tháng** — đủ cho demo portfolio.

### 9.3 Google Gemini API Key (cho AI Chatbot)

1. Truy cập: https://aistudio.google.com/app/apikey
2. Đăng nhập bằng tài khoản Google
3. Click **Create API Key**
4. Chọn hoặc tạo project
5. Sao chép API Key → Dán vào `GEMINI_API_KEY` trong file `.env`

> 💡 Gemini API có **free tier** rất rộng rãi, phù hợp cho portfolio.

---

## 10. Xử lý lỗi thường gặp

### ❌ Lỗi: "Port 8080 already in use"

```powershell
# Tìm process đang dùng port 8080
netstat -ano | findstr :8080

# Kill process (thay PID bằng số tìm được)
taskkill /PID <PID> /F

# Hoặc đổi port trong backend/.env
SERVER_PORT=8081
```

### ❌ Lỗi: "Port 3000 already in use"

```powershell
# Tìm process đang dùng port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Hoặc chạy frontend trên port khác
npx next dev -p 3001
```

### ❌ Lỗi: "Access denied for user 'root'@'localhost'"

```powershell
# Đăng nhập MySQL và reset password
mysql -u root -p
ALTER USER 'root'@'localhost' IDENTIFIED BY 'your_new_password';
FLUSH PRIVILEGES;
```
Sau đó cập nhật `DB_PASSWORD` trong `.env`.

### ❌ Lỗi: "Unknown database 'edusphere_db'"

```sql
-- Tạo lại database
CREATE DATABASE edusphere_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### ❌ Lỗi: Maven "Could not resolve dependencies"

```powershell
# Xóa cache Maven và build lại
mvn dependency:purge-local-repository
mvn clean install -DskipTests
```

### ❌ Lỗi: "NEXT_PUBLIC_API_URL is not defined"

Kiểm tra file `frontend\.env.local` tồn tại và có nội dung:
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```
Sau đó restart frontend (`Ctrl+C` rồi `npm run dev` lại).

### ❌ Lỗi gửi email: "Authentication failed"

- Đảm bảo đã bật **Xác minh 2 bước** trong Gmail
- Dùng **App Password** (16 ký tự), không phải mật khẩu thường
- Kiểm tra `MAIL_USERNAME` đúng định dạng email

### ❌ Backend chạy nhưng Frontend không kết nối được

Kiểm tra CORS trong backend `.env`:
```env
CORS_ORIGINS=http://localhost:3000
```

Đảm bảo backend đang chạy trên port 8080 và `NEXT_PUBLIC_API_URL=http://localhost:8080`.

### ❌ Lỗi iText PDF (Certificate)

Thêm dependency vào `pom.xml` nếu thiếu:
```xml
<dependency>
    <groupId>com.itextpdf</groupId>
    <artifactId>itext-core</artifactId>
    <version>8.0.5</version>
    <type>pom</type>
</dependency>
```

---

## 📱 Tóm tắt nhanh — Mỗi lần muốn chạy

```powershell
# === TERMINAL 1: Backend ===
cd "d:\YEAR 3\ky 4\PROJECT_CA_NHAN\PROJECT LOP HOC\edu_antigravity\backend"
mvn spring-boot:run

# === TERMINAL 2: Frontend ===
cd "d:\YEAR 3\ky 4\PROJECT_CA_NHAN\PROJECT LOP HOC\edu_antigravity\frontend"
npm run dev
```

| URL | Mô tả |
|-----|-------|
| http://localhost:3000 | 🌐 Frontend (Giao diện người dùng) |
| http://localhost:8080/swagger-ui.html | 📖 Swagger API Docs |
| http://localhost:8080/actuator/health | ❤️ Backend Health Check |

---

> 💡 **Mẹo**: Dùng **Windows Terminal** để mở nhiều tab, mỗi tab chạy một service — tiện quản lý hơn nhiều!

---

*EduSphere — Learn Without Limits 🎓*
