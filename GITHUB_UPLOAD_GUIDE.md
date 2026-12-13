# Hướng dẫn làm sạch và đẩy Online Classroom lên GitHub

> Thực hiện tại thư mục source mới nhất trên máy cá nhân: `F:\Online Classroom\online-classroom`. Không dùng lại ZIP cũ để thay thế source hiện tại vì ZIP được cung cấp để soạn báo cáo là snapshot trước một số thay đổi Giai đoạn 7–8.

## 1. Thêm file chuẩn bị

Copy các file sau vào thư mục gốc `online-classroom`:
- `.gitignore`
- `README.md`
- `backend/.env.example`

Giữ file `backend/.env` trên máy để chạy local, nhưng tuyệt đối không commit.

## 2. Kiểm tra file nhạy cảm và thư mục sinh tự động

Từ PowerShell:

```powershell
cd "F:\Online Classroom\online-classroom"

# Kiểm tra file env đang có trên máy (không mở/chép nội dung lên GitHub)
Get-ChildItem -Force -Recurse -File -Filter ".env*" |
  Select-Object FullName

# Kiểm tra node_modules và uploads
Get-ChildItem -Force -Recurse -Directory |
  Where-Object { $_.Name -in @("node_modules", "uploads", "dist") } |
  Select-Object FullName
```

Không cần xóa `.env` local. `.gitignore` sẽ ngăn Git thêm file đó.

## 3. Nếu các file nhạy cảm từng được Git track

Chỉ chạy những lệnh tương ứng nếu `git status`/`git ls-files` cho thấy file đang được track:

```powershell
git rm --cached backend/.env
git rm --cached .env
git rm --cached -r backend/node_modules
git rm --cached -r frontend/node_modules
git rm --cached -r backend/uploads
```

Nếu thư mục/file không được track, Git có thể báo pathspec không khớp; bỏ qua dòng đó.

Nếu `.env` đã từng được push lên repository công khai, chỉ xóa file và thêm `.gitignore` là chưa đủ: hãy thay JWT secret/mật khẩu đã lộ và làm sạch lịch sử Git theo quy trình phù hợp trước khi tiếp tục.

## 4. Xác minh ignore

```powershell
git check-ignore -v backend/.env backend/node_modules frontend/node_modules backend/uploads
```

Lệnh nên chỉ ra quy tắc `.gitignore` áp dụng cho các đường dẫn đó.

## 5. Cài đặt lại dependencies để chắc chắn lockfile hoạt động

```powershell
cd backend
npm ci
cd ..\frontend
npm ci
```

Không đưa `node_modules` lên Git; người nhận clone repo sẽ cài lại bằng `npm ci`.

## 6. Kiểm tra source cuối cùng trước khi commit

- Xác nhận các file Giai đoạn 7–8 có trong source mới nhất: assignment controller/routes, submission upload middleware, dashboard controller/routes, các trang Teacher/Student tương ứng.
- Xác nhận `backend/src/app.js` đã mount `/api/assignments` và `/api/dashboard`.
- Xác nhận `frontend/src/App.jsx` có routes cho các trang bài tập, chấm điểm và dashboard.
- Chạy Backend và Frontend local.
- Chạy `cd frontend; npm run build` và sửa hết lỗi build.
- Trong `Course.js`, kiểm tra `materialSchema` chỉ có một khai báo `url` (snapshot ZIP ban đầu có khai báo trùng).
- Kiểm tra không có import Controller tự import chính nó và không có `router.get/post/put/delete` nằm trong Controller.
- Chụp ảnh các màn hình thật để đưa vào báo cáo.

## 7. Tạo repository GitHub

1. Đăng nhập GitHub.
2. Chọn New repository.
3. Đặt tên ví dụ `online-classroom-mern`.
4. Chọn Public hoặc Private theo yêu cầu giảng viên.
5. Không chọn khởi tạo README nếu source local đã có README.
6. Sao chép URL repository HTTPS.

## 8. Commit và push

Tại thư mục gốc dự án:

```powershell
git init
git add .
git status --short
```

Đọc kỹ kết quả `git status`. Nếu thấy `.env`, `node_modules`, `uploads` hoặc file chứa thông tin bí mật, dừng lại và sửa `.gitignore` trước khi commit.

Sau đó:

```powershell
git commit -m "Initial commit: Online Classroom MERN"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPOSITORY>.git
git push -u origin main
```

Thay `<USERNAME>` và `<REPOSITORY>` bằng URL thật. Nếu remote `origin` đã tồn tại, dùng:

```powershell
git remote -v
git remote set-url origin https://github.com/<USERNAME>/<REPOSITORY>.git
```

## 9. Kiểm tra repository sau khi push

- Mở repository trên GitHub.
- Kiểm tra README hiển thị đúng.
- Xác nhận backend và frontend có `package-lock.json`.
- Xác nhận không có `.env`, `node_modules`, `uploads` hoặc mật khẩu.
- Nếu repository Private, cấp quyền truy cập cho tài khoản GitHub của giảng viên.
- Copy URL GitHub vào báo cáo PDF và biểu mẫu nộp bài.

## 10. Các ảnh cần chụp bổ sung

Ảnh Student Dashboard đã có. Nên chụp thêm từ bản chạy thực tế:
1. Màn hình đăng nhập/đăng ký.
2. Admin quản lý danh mục và Dashboard.
3. Teacher quản lý khóa học.
4. Teacher quản lý tài liệu.
5. Student danh sách khóa học/khóa học của tôi.
6. Student trang tài liệu học tập.
7. Student nộp bài.
8. Teacher xem bài nộp và chấm điểm.
9. Student xem điểm và nhận xét.

Không dùng hình minh họa thay cho ảnh chụp chức năng thực tế trong báo cáo.
