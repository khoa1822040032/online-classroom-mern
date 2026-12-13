# Online Classroom – Hệ thống lớp học trực tuyến

Ứng dụng học tập trực tuyến xây dựng theo kiến trúc **MERN Stack**: MongoDB, Express.js, React.js và Node.js. Hệ thống hỗ trợ ba vai trò chính: Admin, Teacher và Student.

## 1. Chức năng chính

### Xác thực và phân quyền
- Đăng ký và đăng nhập bằng email/mật khẩu.
- Mật khẩu được băm bằng `bcryptjs`; phiên đăng nhập sử dụng JWT.
- Middleware xác thực Token và kiểm tra vai trò `admin`, `teacher`, `student`.
- Tài khoản bị vô hiệu hóa không được tiếp tục truy cập API được bảo vệ.

### Admin
- Dashboard thống kê tổng quan người dùng, vai trò, khóa học, danh mục và trạng thái tài khoản.
- Quản lý danh mục khóa học.
- Lưu ý: kiểm tra trong source cuối cùng rằng chức năng quản lý người dùng/khóa-mở tài khoản đã được triển khai đầy đủ trước khi nộp, vì bản ZIP được dùng để soạn tài liệu không chứa đầy đủ module quản lý người dùng.

### Teacher
- Tạo, xem, cập nhật, công bố/ẩn và xóa khóa học của mình.
- Quản lý tài liệu của khóa học: PDF, Video, Link và bài đọc.
- Xem danh sách sinh viên ghi danh.
- Tạo, cập nhật và xóa bài tập.
- Xem bài nộp, tải file đính kèm, chấm điểm và nhận xét.

### Student
- Xem các khóa học được công bố và ghi danh/hủy ghi danh.
- Xem tài liệu của khóa học sau khi ghi danh.
- Tải PDF, mở Video/Link và đọc nội dung bài học.
- Đánh dấu tài liệu hoàn thành và theo dõi tiến độ.
- Xem bài tập, nộp nội dung văn bản hoặc file, xem điểm và nhận xét.

### Dashboard
- Dashboard thay đổi theo vai trò.
- Thống kê được lấy từ API `/api/dashboard/stats`.

## 2. Công nghệ sử dụng

| Phần | Công nghệ |
|---|---|
| Frontend | React, Vite, React Router, Axios, Bootstrap |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| Upload file | Multer |
| Development | Nodemon, npm |

## 3. Cấu trúc thư mục

```text
online-classroom/
├── backend/
│   ├── src/
│   │   ├── config/              # Kết nối MongoDB
│   │   ├── controllers/         # Xử lý nghiệp vụ/API
│   │   ├── middleware/          # Xác thực, phân quyền, upload
│   │   ├── models/              # Mongoose schemas
│   │   ├── routes/              # REST API routes
│   │   ├── app.js               # Cấu hình Express
│   │   ├── server.js            # Khởi động server
│   │   └── seedAdmin.js         # Tạo Admin ban đầu
│   ├── uploads/                 # File tải lên (không đưa lên Git)
│   ├── .env                     # Cấu hình local (không đưa lên Git)
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/                 # Axios client
│   │   ├── components/          # ProtectedRoute, GuestRoute
│   │   ├── context/             # AuthContext
│   │   ├── pages/               # Trang theo vai trò
│   │   └── App.jsx              # React Router
│   └── package.json
├── .gitignore
└── README.md
```

Các module Assignment, Submission, Dashboard và trang học tập/bài tập ở bản code làm việc cuối cùng cần được giữ trong các thư mục tương ứng `controllers/`, `routes/`, `middleware/` và `pages/`.

## 4. Cơ sở dữ liệu MongoDB

Database mặc định: `online_classroom`.

| Collection | Nội dung |
|---|---|
| `users` | Tài khoản, email, mật khẩu đã băm, vai trò, trạng thái |
| `categories` | Danh mục khóa học |
| `courses` | Khóa học, giảng viên, danh mục, trạng thái và mảng tài liệu |
| `enrollments` | Sinh viên ghi danh, tiến độ, tài liệu hoàn thành |
| `assignments` | Đề bài, hạn nộp, điểm tối đa, khóa học và giảng viên |
| `submissions` | Bài làm, file, điểm, nhận xét và trạng thái chấm |

Quan hệ chính:
- Một Teacher có thể tạo nhiều Course.
- Một Category có thể được gán cho nhiều Course.
- Student và Course liên kết nhiều-nhiều thông qua Enrollment.
- Một Course có nhiều Assignment.
- Một Assignment có nhiều Submission; mỗi Student có một bản ghi nộp cho một Assignment.
- Tài liệu học tập hiện được lưu dưới dạng mảng subdocument trong Course.

## 5. Cài đặt và khởi chạy local

### Yêu cầu
- Node.js và npm (dự án đã được chạy thử với Node.js 24.x).
- MongoDB Community Server đang chạy local hoặc một MongoDB URI có thể truy cập.
- Git và VS Code (khuyến nghị).

### Bước 1 – Tạo file môi trường

Tại thư mục gốc dự án:

```powershell
Copy-Item backend\.env.example backend\.env
```

Mở `backend/.env` và cấu hình các biến:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/online_classroom
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
ADMIN_NAME=System Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_strong_password
```

Không commit file `backend/.env` lên GitHub.

### Bước 2 – Cài dependencies Backend

```powershell
cd backend
npm ci
```

Nếu không có `package-lock.json` đồng bộ, dùng `npm install`.

### Bước 3 – Tạo tài khoản Admin (nếu cần)

Đảm bảo đã cấu hình `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` trong `backend/.env`, sau đó chạy:

```powershell
node src/seedAdmin.js
```

Nếu email đã tồn tại, script không tự đổi vai trò hoặc mật khẩu của tài khoản đó.

### Bước 4 – Khởi động Backend

```powershell
npm run dev
```

Backend mặc định chạy tại `http://localhost:5000`.

Kiểm tra:

```text
http://localhost:5000/api/health
```

### Bước 5 – Cài dependencies Frontend

Mở Terminal mới tại thư mục gốc:

```powershell
cd frontend
npm ci
```

### Bước 6 – Khởi động Frontend

```powershell
npm run dev
```

Vite mặc định chạy tại `http://localhost:5173`.

Mở `http://localhost:5173` trên trình duyệt.

### Lệnh hữu ích

```powershell
# Frontend production build
cd frontend
npm run build

# Frontend lint
npm run lint
```

## 6. API Endpoints chính

Tất cả URL dưới đây dùng tiền tố `http://localhost:5000`.

### Authentication

| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| POST | `/api/auth/register` | Đăng ký | Public |
| POST | `/api/auth/login` | Đăng nhập, nhận JWT | Public |
| GET | `/api/auth/me` | Lấy người dùng hiện tại | JWT |

### Categories

| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/api/categories` | Danh mục đang hoạt động | Public |
| GET | `/api/categories/manage` | Danh sách quản trị | Admin |
| POST | `/api/categories` | Tạo danh mục | Admin |
| PUT | `/api/categories/:id` | Cập nhật danh mục | Admin |
| DELETE | `/api/categories/:id` | Xóa mềm danh mục | Admin |

### Courses and materials

| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| POST | `/api/courses` | Tạo khóa học | Teacher |
| GET | `/api/courses/my` | Khóa học của tôi | Teacher |
| GET | `/api/courses/my/:id` | Chi tiết khóa học của tôi | Teacher |
| PUT | `/api/courses/:id` | Cập nhật khóa học | Teacher |
| DELETE | `/api/courses/:id` | Xóa khóa học | Teacher |
| GET | `/api/courses` | Danh sách khóa học công bố | Public |
| GET | `/api/courses/:id` | Chi tiết khóa học công bố | Public |
| POST | `/api/courses/:id/materials` | Upload PDF | Teacher sở hữu khóa học |
| POST | `/api/courses/:id/materials/content` | Thêm Video/Link/Reading | Teacher sở hữu khóa học |
| DELETE | `/api/courses/:id/materials/:materialId` | Xóa tài liệu | Teacher sở hữu khóa học |
| GET | `/api/courses/:id/materials` | Xem tài liệu khóa học | Student đã ghi danh |
| GET | `/api/courses/:id/materials/:materialId/file` | Tải PDF | Người dùng được phép |

### Enrollments

| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| POST | `/api/enrollments/:courseId` | Ghi danh khóa học | Student |
| GET | `/api/enrollments/my` | Khóa học đã ghi danh | Student |
| GET | `/api/enrollments/course/:courseId` | Danh sách học viên | Teacher |
| PATCH | `/api/enrollments/:enrollmentId/materials/:materialId/complete` | Đánh dấu hoàn thành tài liệu | Student |
| DELETE | `/api/enrollments/:enrollmentId` | Hủy ghi danh | Student |

### Assignments and submissions

Các endpoint này thuộc phần mở rộng được xây dựng trong giai đoạn Assignment; cần đảm bảo các file `assignmentRoutes.js` và `assignmentController.js` đã có trong source cuối cùng trước khi push.

| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| POST | `/api/assignments/courses/:courseId` | Tạo bài tập | Teacher |
| GET | `/api/assignments/courses/:courseId/teacher` | Bài tập của khóa học | Teacher |
| PUT | `/api/assignments/:assignmentId` | Cập nhật bài tập | Teacher |
| DELETE | `/api/assignments/:assignmentId` | Xóa bài tập và bài nộp liên quan | Teacher |
| GET | `/api/assignments/courses/:courseId` | Student xem bài tập và bài nộp của mình | Student đã ghi danh |
| POST | `/api/assignments/:assignmentId/submissions` | Nộp bài bằng text/file | Student đã ghi danh |
| GET | `/api/assignments/submissions/:submissionId/file` | Tải file bài nộp | Student chủ bài nộp / Teacher sở hữu khóa học |
| GET | `/api/assignments/:assignmentId/submissions` | Xem bài nộp | Teacher sở hữu khóa học |
| PUT | `/api/assignments/submissions/:submissionId/grade` | Chấm điểm và nhận xét | Teacher sở hữu khóa học |

### Dashboard

| Method | Endpoint | Mô tả | Quyền |
|---|---|---|---|
| GET | `/api/dashboard/stats` | Thống kê theo vai trò | Admin / Teacher / Student |

## 7. Bảo mật và lưu ý khi triển khai

- Không đưa `.env`, mật khẩu, JWT secret hoặc dữ liệu tài khoản thật lên GitHub.
- Không đưa `node_modules/`, thư mục upload và file build `dist/` lên GitHub.
- Mật khẩu người dùng được băm trước khi lưu.
- API được bảo vệ bằng JWT và middleware phân quyền.
- Quyền sở hữu khóa học/ghi danh được kiểm tra phía Backend.
- File upload cần giới hạn dung lượng và định dạng; không nên phục vụ thư mục upload công khai nếu file cần xác thực.
- Trước khi deploy thật, cấu hình HTTPS, CORS theo domain triển khai, secret riêng và lưu trữ file phù hợp.

## 8. Trạng thái kiểm thử được ghi nhận

Theo quá trình kiểm thử của người thực hiện:
- Đăng ký và đăng nhập Student hoạt động.
- Ba vai trò Admin, Teacher, Student đã được kiểm tra Dashboard.
- Dashboard API trả HTTP 200 với Token hợp lệ; khi không có Token trả HTTP 401.
- Luồng bài tập đã được kiểm thử: Student nộp bài, Teacher chấm điểm và Student xem điểm/nhận xét.
- Các chức năng Teacher quản lý khóa học/tài liệu và Student ghi danh/học tập đã được triển khai trong quá trình phát triển.

Kết quả trên là ghi nhận kiểm thử local; chưa đồng nghĩa với kiểm thử tải, kiểm thử bảo mật chuyên sâu hoặc triển khai production.

## 9. Tác giả

- Sinh viên: Nguyễn Đăng Khoa
- MSSV: 1822040032 (vui lòng xác nhận lại trước khi nộp)
- Đề tài: Online Classroom – Hệ thống lớp học trực tuyến
- Môn học: Lập trình Web (MERN Stack)
