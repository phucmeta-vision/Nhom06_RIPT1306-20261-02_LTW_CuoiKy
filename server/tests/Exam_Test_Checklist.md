# EXAM_TEST CHECKLIST – TV3 / PTIT EDU

Checklist theo 12 dòng kiểm thử trong bảng phân công. Các dòng ghi TV4 cần chạy sau khi TV4 ghép Attempt API/UI.

## A. Kiểm thử thuộc TV3

| STT | Tình huống | Cách kiểm thử | Kết quả mong đợi |
|---:|---|---|---|
| 10 | Tạo đề thủ công | Gửi `POST /api/exams` với các `questionIds` cùng `subjectId`; thử thêm ID trùng, ID không tồn tại và câu hỏi khác môn | Đề lưu đúng thứ tự câu được chọn; ID trùng bị từ chối; ID sai/khác môn trả 400/422 và không lưu đề |
| 11 | Tạo đề ngẫu nhiên | Gửi `selectionMode: random`, đặt số lượng `easy`, `medium`, `hard`; sau đó yêu cầu nhiều hơn số câu hiện có | `questionIds` có đúng số lượng mỗi mức; nếu thiếu, API trả `details.insufficient` gồm `difficulty`, `requested`, `available` |
| 12 | Mã đề duy nhất | Tạo liên tiếp nhiều đề; gọi `GET /api/exams/code/:code` với mã đúng và mã sai | Mọi mã lưu không trùng nhờ unique index; mã sai trả 404; mã đúng không trả `correctAnswers` |
| 21 | Thống kê Aggregation | Tạo attempts mẫu theo cùng `examId`, có `score` dạng Number; gọi `GET /api/exams/:examId/analytics` | `averageScore`, min/max, tổng lượt và phổ điểm khớp mẫu; controller gọi `Attempt.aggregate()` |

## B. Kiểm thử tích hợp TV4

| STT | Tình huống | Cách kiểm thử | Kết quả mong đợi |
|---:|---|---|---|
| 13 | Ngoài giờ mở đề | Gọi API start attempt trước `openAt`, rồi sau `closeAt` | Server từ chối bằng `EXAM_NOT_OPEN` hoặc `EXAM_CLOSED`; TV4 phải gọi `assertExamWindow()` |
| 14 | Vượt số lần thi | Tạo `maxAttempts` attempts cho một cặp `examId/studentId`, rồi gọi start attempt tiếp | Server không tạo attempt mới; trả `MAX_ATTEMPTS_REACHED`; TV4 phải gọi `assertAttemptsAvailable()` |
| 15 | Không lộ đáp án | Mở Network/DevTools trong lúc thi; kiểm tra response của API thi, tra mã và phục hồi bài | Không response thí sinh nào chứa `correctAnswers` hoặc đáp án nội bộ. TV3 đã lọc ở Exam API và giới hạn `/api/questions` cho Lecturer/Admin |
| 16 | F5 không mất bài | Chọn một số đáp án, đánh dấu câu, reload trình duyệt | Câu trả lời và cờ đánh dấu khôi phục từ Attempt server/localStorage theo thiết kế TV4 |
| 17 | F5 không reset đồng hồ | Bắt đầu thi, đợi một lúc, reload trang | Thời gian còn lại tính từ `startedAt`/`expiresAt` phía server, không reset khi reload |
| 18 | Hết giờ tự động nộp | Cho đồng hồ về 0 trong bài test | Client gọi submit; server tự kiểm tra deadline, tính điểm và khóa attempt; xử lý idempotent |
| 19 | Chấm điểm phía server | Gửi payload có `score` giả từ client | Server bỏ qua score client, lấy câu trả lời đúng từ DB và tự tính `Attempt.score` |
| 20 | Xem lịch sử người khác | Đăng nhập Student A, gọi API attempt của Student B | API trả 403/404; không trả dữ liệu bài làm của Student B |

## C. Kiểm thử phân quyền TV3

1. Đăng nhập Lecturer A, tạo đề A; đăng nhập Lecturer B và gọi GET/PUT/DELETE vào ID đề A: API trả 404, không lộ dữ liệu.
2. Đăng nhập Admin và gọi GET/PUT/DELETE đề của Lecturer A: được phép theo quy tắc Admin.
3. Đăng nhập Student và gọi `/api/exams` hoặc `/api/questions`: nhận 403; không đọc được ngân hàng đáp án.
4. Dùng mã đề công khai trong thời gian mở: response chỉ có `content`, `options`, `type`, `difficulty`; không có `correctAnswers`.

## D. Chuẩn bị dữ liệu

- Có ít nhất một môn học với `subjectId` ObjectId hợp lệ.
- Có Question thuộc môn đó ở cả ba mức `easy`, `medium`, `hard` theo đúng enum TV2.
- Tài khoản có role `lecturer` và `admin`; hai Lecturer có ID khác nhau.
- Để chạy C10/C11 và test 13–20 cần TV4 tạo `Attempt` theo hợp đồng trong `TV3_INTEGRATION.md`.
