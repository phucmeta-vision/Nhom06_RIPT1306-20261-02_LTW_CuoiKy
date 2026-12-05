require('dotenv').config();
const dns = require('dns');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Subject = require('../models/Subject');
const Question = require('../models/Question');
const Exam = require('../models/Exam');
const { ROLES, USER_STATUS, SUBJECT_STATUS } = require('../constants/roles');

dns.setServers(['8.8.8.8', '8.8.4.4']);

const DEMO_USERS = [
  {
    name: 'Quản trị viên Hệ thống',
    email: 'admin@quiz.edu.vn',
    password: 'Password123!',
    role: ROLES.ADMIN,
    status: USER_STATUS.ACTIVE,
  },
  {
    name: 'Giảng viên Lập trình Web',
    email: 'lecturer@quiz.edu.vn',
    password: 'Password123!',
    role: ROLES.LECTURER,
    status: USER_STATUS.ACTIVE,
  },
  {
    name: 'Thí sinh Nguyễn Văn An',
    email: 'student@quiz.edu.vn',
    password: 'Password123!',
    role: ROLES.STUDENT,
    status: USER_STATUS.ACTIVE,
  },
  {
    name: 'Thí sinh Trần Thị Bình',
    email: 'student2@quiz.edu.vn',
    password: 'Password123!',
    role: ROLES.STUDENT,
    status: USER_STATUS.ACTIVE,
  },
];

const DEMO_SUBJECTS = [
  {
    code: 'INT1434',
    name: 'Lập trình Web',
    description: 'HTML, CSS, JavaScript ES6, ReactJS, Node.js, Express và MongoDB.',
    status: SUBJECT_STATUS.ACTIVE,
  },
  {
    code: 'INT1313',
    name: 'Cơ sở dữ liệu',
    description: 'Mô hình quan hệ, SQL, chuẩn hóa dữ liệu và hệ quản trị CSDL.',
    status: SUBJECT_STATUS.ACTIVE,
  },
  {
    code: 'INT1306',
    name: 'Cấu trúc dữ liệu và Giải thuật',
    description: 'Danh sách liên kết, cây, đồ thị, sắp xếp và tìm kiếm.',
    status: SUBJECT_STATUS.ACTIVE,
  },
  {
    code: 'INT1336',
    name: 'Mạng máy tính',
    description: 'Kiến trúc TCP/IP, giao thức HTTP, DNS và bảo mật mạng cơ bản.',
    status: SUBJECT_STATUS.ACTIVE,
  },
  {
    code: 'BAS1150',
    name: 'Toán rời rạc (Lưu trữ)',
    description: 'Môn học ví dụ ở trạng thái ngưng hoạt động để kiểm thử lọc.',
    status: SUBJECT_STATUS.INACTIVE,
  },
];

const makeOptions = (a, b, c, d) => [
  { id: 'A', content: a },
  { id: 'B', content: b },
  { id: 'C', content: c },
  { id: 'D', content: d },
];

const DEMO_QUESTIONS = [
  // ================= INT1434 - Lập trình Web (10 câu) =================
  {
    subjectCode: 'INT1434',
    content: 'Thẻ HTML ngữ nghĩa nào dùng để bao bọc nội dung chính duy nhất của trang web?',
    options: makeOptions('<section>', '<main>', '<article>', '<aside>'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1434',
    content: 'Trong JavaScript ES6, từ khóa nào khai báo biến có phạm vi khối (block scope) và không thể gán lại giá trị tham chiếu?',
    options: makeOptions('var', 'let', 'const', 'static'),
    correctAnswers: ['C'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1434',
    content: 'Mã trạng thái HTTP nào biểu thị người dùng chưa xác thực (thiếu hoặc sai JWT token)?',
    options: makeOptions('400 Bad Request', '401 Unauthorized', '403 Forbidden', '404 Not Found'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1434',
    content: 'Trong React Router v6/v7, những thành phần/hook nào thường dùng cho Nested Routes và điều hướng? (Chọn nhiều đáp án)',
    options: makeOptions('<Outlet />', 'useNavigate()', '<Navigate />', 'document.location.reload()'),
    correctAnswers: ['A', 'B', 'C'],
    type: 'multiple',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1434',
    content: 'Trong React, hàm cleanup trả về từ useEffect được gọi vào thời điểm nào? (Chọn nhiều đáp án)',
    options: makeOptions(
      'Trước khi component unmount khỏi DOM',
      'Trước khi effect chạy lại ở lần render kế tiếp khi dependency thay đổi',
      'Ngay sau khi khai báo useState',
      'Chỉ khi xảy ra lỗi runtime'
    ),
    correctAnswers: ['A', 'B'],
    type: 'multiple',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1434',
    content: 'Hook nào trong React dùng để ghi nhớ (memoize) kết quả của một phép tính tốn kém giữa các lần render?',
    options: makeOptions('useRef', 'useMemo', 'useEffect', 'useReducer'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1434',
    content: 'Trong Create React App (CRA), biến môi trường tùy chỉnh phía client phải bắt đầu bằng tiền tố nào?',
    options: makeOptions('VITE_', 'NEXT_PUBLIC_', 'REACT_APP_', 'NODE_'),
    correctAnswers: ['C'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1434',
    content: 'Vì sao khi thi trắc nghiệm trực tuyến, điểm số và đáp án đúng phải được xử lý ở phía server? (Chọn nhiều đáp án)',
    options: makeOptions(
      'Ngăn thí sinh xem đáp án qua DevTools / Network trước khi nộp',
      'Tránh việc client giả mạo payload điểm số gửi lên server',
      'Đảm bảo đồng hồ và hạn nộp bài dựa trên thời gian tin cậy của server',
      'Để tăng kích thước gói tin JSON trả về trình duyệt'
    ),
    correctAnswers: ['A', 'B', 'C'],
    type: 'multiple',
    difficulty: 'hard',
  },
  {
    subjectCode: 'INT1434',
    content: 'Trong Express.js, middleware xử lý lỗi tập trung chuẩn có bao nhiêu tham số?',
    options: makeOptions('2 tham số (req, res)', '3 tham số (req, res, next)', '4 tham số (err, req, res, next)', '1 tham số (err)'),
    correctAnswers: ['C'],
    type: 'single',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1434',
    content: 'Khi hai người dùng cùng đặt một tài nguyên bị xung đột trạng thái (ví dụ đặt trùng ghế hoặc trùng mã duy nhất), mã HTTP phù hợp nhất là gì?',
    options: makeOptions('201 Created', '403 Forbidden', '409 Conflict', '502 Bad Gateway'),
    correctAnswers: ['C'],
    type: 'single',
    difficulty: 'hard',
  },

  // ================= INT1313 - Cơ sở dữ liệu (8 câu) =================
  {
    subjectCode: 'INT1313',
    content: 'Trong mô hình dữ liệu quan hệ, ràng buộc nào đảm bảo mỗi bản ghi trong bảng được định danh duy nhất?',
    options: makeOptions('Foreign Key', 'Primary Key', 'Check Constraint', 'Default Value'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1313',
    content: 'Trong MongoDB, kiểu dữ liệu mặc định của trường _id được sinh tự động cho mỗi document là gì?',
    options: makeOptions('UUIDv4', 'AutoIncrement Integer', 'ObjectId', 'String(32)'),
    correctAnswers: ['C'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1313',
    content: 'Những câu lệnh nào thuộc nhóm DML (Data Manipulation Language) trong SQL? (Chọn nhiều đáp án)',
    options: makeOptions('SELECT', 'INSERT', 'UPDATE', 'CREATE TABLE'),
    correctAnswers: ['A', 'B', 'C'],
    type: 'multiple',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1313',
    content: 'Trong MongoDB Aggregation Pipeline, stage nào dùng để lọc document trước khi gom nhóm?',
    options: makeOptions('$group', '$match', '$project', '$unwind'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1313',
    content: 'Toán tử truy vấn nào trong MongoDB kiểm tra giá trị của một trường nằm trong một mảng các giá trị cho trước?',
    options: makeOptions('$regex', '$in', '$gte', '$exists'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1313',
    content: 'Các tiêu chí nào đúng khi thiết kế chuẩn hóa 3NF (Third Normal Form)? (Chọn nhiều đáp án)',
    options: makeOptions(
      'Bảng đã đạt chuẩn 2NF',
      'Không tồn tại phụ thuộc bắc cầu từ thuộc tính không khóa vào khóa chính',
      'Mỗi ô dữ liệu chỉ chứa giá trị nguyên tử',
      'Cho phép lặp lại nhóm cột giống nhau trong cùng một bảng'
    ),
    correctAnswers: ['A', 'B', 'C'],
    type: 'multiple',
    difficulty: 'hard',
  },
  {
    subjectCode: 'INT1313',
    content: 'Trong SQL, mệnh đề nào dùng để lọc các nhóm bản ghi sau khi đã thực hiện GROUP BY?',
    options: makeOptions('WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1313',
    content: 'Những phát biểu nào đúng về Index trong MongoDB? (Chọn nhiều đáp án)',
    options: makeOptions(
      'Tăng tốc độ truy vấn tìm kiếm và sắp xếp trên trường được đánh index',
      'Unique index giúp ngăn chèn trùng lặp giá trị (ví dụ email hoặc mã đề)',
      'Đánh quá nhiều index có thể làm chậm thao tác ghi (insert/update)',
      'Index bắt buộc phải tạo thủ công cho trường _id'
    ),
    correctAnswers: ['A', 'B', 'C'],
    type: 'multiple',
    difficulty: 'hard',
  },

  // ================= INT1306 - Cấu trúc dữ liệu & Giải thuật (8 câu) =================
  {
    subjectCode: 'INT1306',
    content: 'Cấu trúc dữ liệu Ngăn xếp (Stack) hoạt động theo nguyên tắc nào?',
    options: makeOptions('FIFO (Vào trước ra trước)', 'LIFO (Vào sau ra trước)', 'Truy cập ngẫu nhiên theo chỉ số', 'Ưu tiên theo trọng số'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1306',
    content: 'Độ phức tạp thời gian trung bình của thuật toán Tìm kiếm nhị phân (Binary Search) trên mảng đã sắp xếp là bao nhiêu?',
    options: makeOptions('O(1)', 'O(log n)', 'O(n)', 'O(n log n)'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1306',
    content: 'Những thuật toán sắp xếp nào có độ phức tạp trung bình là O(n log n)? (Chọn nhiều đáp án)',
    options: makeOptions('Merge Sort', 'Quick Sort', 'Bubble Sort', 'Heap Sort'),
    correctAnswers: ['A', 'B', 'D'],
    type: 'multiple',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1306',
    content: 'Phép duyệt cây nhị phân tìm kiếm (BST) nào cho kết quả các phần tử theo thứ tự tăng dần?',
    options: makeOptions('Pre-order (Tiền thứ tự)', 'In-order (Trung thứ tự)', 'Post-order (Hậu thứ tự)', 'Level-order (Theo tầng)'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1306',
    content: 'Thuật toán duyệt đồ thị theo chiều rộng (BFS) sử dụng cấu trúc dữ liệu phụ trợ nào?',
    options: makeOptions('Stack', 'Queue', 'Min-Heap', 'Trie'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1306',
    content: 'Trong Bảng băm (Hash Table), những kỹ thuật nào dùng để xử lý đụng độ (collision)? (Chọn nhiều đáp án)',
    options: makeOptions('Separate Chaining (Dây chuyền)', 'Linear Probing (Dò tuyến tính)', 'Double Hashing', 'Binary Lifting'),
    correctAnswers: ['A', 'B', 'C'],
    type: 'multiple',
    difficulty: 'hard',
  },
  {
    subjectCode: 'INT1306',
    content: 'Độ phức tạp thời gian trong trường hợp xấu nhất của Quick Sort (khi chọn pivot không tốt trên mảng đã sắp xếp) là gì?',
    options: makeOptions('O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'),
    correctAnswers: ['C'],
    type: 'single',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1306',
    content: 'Thuật toán Dijkstra tìm đường đi ngắn nhất từ một đỉnh nguồn áp dụng chính xác khi đồ thị thỏa mãn điều kiện nào?',
    options: makeOptions(
      'Đồ thị có trọng số cạnh không âm',
      'Đồ thị bắt buộc phải là cây nhị phân',
      'Đồ thị có chu trình âm',
      'Đồ thị không có cạnh có hướng'
    ),
    correctAnswers: ['A'],
    type: 'single',
    difficulty: 'hard',
  },

  // ================= INT1336 - Mạng máy tính (8 câu) =================
  {
    subjectCode: 'INT1336',
    content: 'Giao thức DNS (Domain Name System) có chức năng chính là gì?',
    options: makeOptions(
      'Mã hóa dữ liệu truyền trên trình duyệt',
      'Phân giải tên miền sang địa chỉ IP',
      'Cấp phát địa chỉ IP động cho thiết bị',
      'Định tuyến gói tin giữa các router'
    ),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1336',
    content: 'Cổng (port) mặc định của giao thức HTTPS là bao nhiêu?',
    options: makeOptions('21', '53', '80', '443'),
    correctAnswers: ['D'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1336',
    content: 'Trong mô hình OSI 7 tầng, giao thức TCP và UDP hoạt động ở tầng nào?',
    options: makeOptions('Tầng Mạng (Network)', 'Tầng Giao vận (Transport)', 'Tầng Phiên (Session)', 'Tầng Ứng dụng (Application)'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'easy',
  },
  {
    subjectCode: 'INT1336',
    content: 'Những đặc điểm nào thuộc về giao thức TCP so với UDP? (Chọn nhiều đáp án)',
    options: makeOptions(
      'Hướng kết nối (Connection-oriented) với bắt tay 3 bước',
      'Đảm bảo độ tin cậy và đúng thứ tự gói tin',
      'Có cơ chế kiểm soát luồng và kiểm soát tắc nghẽn',
      'Không cần thiết lập kết nối và không kiểm tra mất gói'
    ),
    correctAnswers: ['A', 'B', 'C'],
    type: 'multiple',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1336',
    content: 'Thứ tự 3 gói tin trong quá trình bắt tay 3 bước (3-way handshake) của TCP là gì?',
    options: makeOptions('SYN → SYN-ACK → ACK', 'ACK → SYN → FIN', 'SYN → ACK → RST', 'HELLO → ACK → DATA'),
    correctAnswers: ['A'],
    type: 'single',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1336',
    content: 'Với mặt nạ mạng (Subnet Mask) /24 (255.255.255.0), một mạng con IPv4 có tối đa bao nhiêu địa chỉ IP khả dụng cho host?',
    options: makeOptions('256', '254', '255', '128'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'medium',
  },
  {
    subjectCode: 'INT1336',
    content: 'Những cặp giao thức - cổng mặc định nào sau đây là đúng? (Chọn nhiều đáp án)',
    options: makeOptions('HTTP - 80', 'SSH - 22', 'DNS - 53', 'SMTP - 443'),
    correctAnswers: ['A', 'B', 'C'],
    type: 'multiple',
    difficulty: 'hard',
  },
  {
    subjectCode: 'INT1336',
    content: 'Thiết bị Switch tầng 2 chuyển tiếp khung dữ liệu (Frame) dựa trên thông tin nào?',
    options: makeOptions('Địa chỉ IP đích', 'Địa chỉ MAC đích', 'Số hiệu cổng TCP', 'Tên miền URL'),
    correctAnswers: ['B'],
    type: 'single',
    difficulty: 'hard',
  },
];

const runSeed = async () => {
  await connectDB();

  let adminUser = null;
  let lecturerUser = null;

  for (const userData of DEMO_USERS) {
    let user = await User.findOne({ email: userData.email });
    if (!user) {
      user = await User.create(userData);
      console.log(`Created demo user: ${user.email} (${user.role})`);
    } else {
      console.log(`User already exists: ${user.email}`);
    }
    if (user.role === ROLES.ADMIN && !adminUser) adminUser = user;
    if (user.role === ROLES.LECTURER && !lecturerUser) lecturerUser = user;
  }

  const subjectByCode = {};
  for (const subjectData of DEMO_SUBJECTS) {
    let subject = await Subject.findOne({
      $or: [{ code: subjectData.code }, { name: subjectData.name }],
    });
    if (!subject) {
      subject = await Subject.create({
        ...subjectData,
        createdBy: adminUser ? adminUser._id : undefined,
      });
      console.log(`Created subject: ${subject.code} - ${subject.name}`);
    } else {
      console.log(`Subject already exists: ${subject.name}`);
    }
    subjectByCode[subjectData.code] = subject;
  }

  const ownerId = lecturerUser?._id || adminUser?._id;
  const questionsBySubject = {};
  let createdQuestions = 0;

  for (const qData of DEMO_QUESTIONS) {
    const subject = subjectByCode[qData.subjectCode];
    if (!subject || !ownerId) continue;

    if (!questionsBySubject[qData.subjectCode]) {
      questionsBySubject[qData.subjectCode] = [];
    }

    let question = await Question.findOne({
      subjectId: subject._id,
      content: qData.content,
    });

    if (!question) {
      question = await Question.create({
        subjectId: subject._id,
        content: qData.content,
        options: qData.options,
        correctAnswers: qData.correctAnswers,
        type: qData.type,
        difficulty: qData.difficulty,
        createdBy: ownerId,
      });
      createdQuestions += 1;
    }

    questionsBySubject[qData.subjectCode].push(question._id);
  }

  console.log(`Questions ready (${createdQuestions} newly created, ${DEMO_QUESTIONS.length} total seed templates).`);

  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const twoWeeksLater = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);

  const DEMO_EXAMS = [
    {
      title: 'Kiểm tra giữa kỳ Lập trình Web (React & Express)',
      code: 'PTIT-WEB01',
      subjectId: subjectByCode.INT1434?._id,
      selectionMode: 'manual',
      questionIds: (questionsBySubject.INT1434 || []).slice(0, 8),
      duration: 15,
      openAt: yesterday,
      closeAt: nextMonth,
      maxAttempts: 3,
      createdBy: ownerId,
      status: 'published',
    },
    {
      title: 'Ôn tập Cơ sở dữ liệu & MongoDB Aggregation',
      code: 'PTIT-DB01',
      subjectId: subjectByCode.INT1313?._id,
      selectionMode: 'random',
      questionIds: questionsBySubject.INT1313 || [],
      randomConfig: { easy: 3, medium: 3, hard: 2 },
      duration: 15,
      openAt: yesterday,
      closeAt: nextMonth,
      maxAttempts: 5,
      createdBy: ownerId,
      status: 'published',
    },
    {
      title: 'Đánh giá Cấu trúc dữ liệu & Giải thuật',
      code: 'PTIT-DSA01',
      subjectId: subjectByCode.INT1306?._id,
      selectionMode: 'manual',
      questionIds: (questionsBySubject.INT1306 || []).slice(0, 6),
      duration: 20,
      openAt: yesterday,
      closeAt: nextMonth,
      maxAttempts: 2,
      createdBy: ownerId,
      status: 'published',
    },
    {
      title: 'Đề thi thử Mạng máy tính (Bản nháp)',
      code: 'PTIT-NET01',
      subjectId: subjectByCode.INT1336?._id,
      selectionMode: 'manual',
      questionIds: (questionsBySubject.INT1336 || []).slice(0, 6),
      duration: 15,
      openAt: tomorrow,
      closeAt: twoWeeksLater,
      maxAttempts: 1,
      createdBy: ownerId,
      status: 'draft',
    },
  ];

  for (const examData of DEMO_EXAMS) {
    if (!examData.subjectId || !examData.createdBy) continue;
    const existingExam = await Exam.findOne({ code: examData.code });
    if (!existingExam) {
      await Exam.create(examData);
      console.log(`Created demo exam: ${examData.code} - ${examData.title}`);
    } else {
      console.log(`Exam already exists: ${examData.code}`);
    }
  }

  console.log('Seed completed successfully!');
};

if (require.main === module) {
  runSeed()
    .then(() => mongoose.disconnect())
    .catch(async (err) => {
      console.error('Seed failed:', err);
      await mongoose.disconnect();
      process.exit(1);
    });
}

module.exports = { runSeed, DEMO_USERS, DEMO_SUBJECTS, DEMO_QUESTIONS };
