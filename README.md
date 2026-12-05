# Hệ thống Thi Trắc Nghiệm Trực Tuyến (PTIT EDU – Nhóm 4)

Ứng dụng web full-stack quản lý ngân hàng câu hỏi, tạo đề thi, tổ chức thi trắc nghiệm trực tuyến có đồng hồ đếm ngược theo thời gian server, chấm điểm tại server và thống kê phổ điểm.

- **Frontend:** Create React App (CRA), React Router, Redux Toolkit, Context API, Axios
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs

---

## 1. Cấu trúc thư mục

```text
.
├── client/                     # Frontend React (Create React App)
│   ├── public/index.html       # HTML gốc có <div id="root"></div>
│   ├── src/
│   │   ├── assets/             # Hình ảnh, icon tĩnh
│   │   ├── components/         # Reusable UI & Layout components
│   │   ├── pages/              # Pages theo vai trò (auth, admin, lecturer, student, common)
│   │   ├── hooks/              # Custom hooks (useAuth, useTheme, useDebounce, ...)
│   │   ├── contexts/           # AuthContext, ThemeContext
│   │   ├── features/           # Redux Toolkit store, slices & attemptReducer
│   │   ├── services/           # Axios api.js, authApi, userApi, subjectApi, attemptApi
│   │   ├── routes/             # AppRoutes & ProtectedRoute
│   │   ├── App.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
├── server/                     # Backend Express + MongoDB
│   ├── config/db.js            # Kết nối MongoDB
│   ├── constants/roles.js      # ROLES, USER_STATUS, SUBJECT_STATUS
│   ├── models/                 # User, Subject, Question, Exam, Attempt
│   ├── controllers/            # auth, user, subject, question, exam, attempt, analytics
│   ├── routes/                 # /api/auth, /api/users, /api/subjects, /api/questions, /api/exams, /api/attempts
│   ├── middleware/             # auth, authorize, examAuth, studentAuth, errorHandler
│   ├── services/               # grading, examPolicy, manual/random selection, examCode
│   ├── utils/                  # AppError, asyncHandler, validators, examStatus
│   ├── seed/seed.js            # Script tạo dữ liệu mẫu
│   ├── tests/                  # Integration & unit tests (node:test + supertest)
│   ├── app.js
│   ├── server.js
│   └── .env.example
```

---

## 2. Hướng dẫn cài đặt và chạy dự án

### Bước 1: Chạy Backend (`server`)
```bash
cd server
npm install
```
Tạo file `server/.env` từ `server/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/thi_trac_nghiem
JWT_SECRET=thay_bang_chuoi_bi_mat_du_dai
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```
Seed dữ liệu mẫu (tài khoản 3 vai trò và môn học mẫu):
```bash
npm run seed
```
Khởi động server phát triển:
```bash
npm run dev
```

### Bước 2: Chạy Frontend (`client` – Create React App)
```bash
cd client
npm install
```
Tạo file `client/.env` từ `client/.env.example`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```
Chạy Frontend tại `http://localhost:3000`:
```bash
npm start
```
Build bản production (`client/build/`):
```bash
npm run build
```

---

## 3. Tài khoản demo (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Admin** | `admin@quiz.edu.vn` | `Password123!` |
| **Lecturer** | `lecturer@quiz.edu.vn` | `Password123!` |
| **Student** | `student@quiz.edu.vn` | `Password123!` |

---

## 4. Kiểm thử Backend (TV1)

```bash
cd server
npm test
```
