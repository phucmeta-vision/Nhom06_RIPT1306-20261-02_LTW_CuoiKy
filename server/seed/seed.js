require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Subject = require('../models/Subject');
const { ROLES, USER_STATUS, SUBJECT_STATUS } = require('../constants/roles');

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

const runSeed = async () => {
  await connectDB();

  let adminUser = null;
  for (const userData of DEMO_USERS) {
    let user = await User.findOne({ email: userData.email });
    if (!user) {
      user = await User.create(userData);
      console.log(`Created demo user: ${user.email} (${user.role})`);
    } else {
      console.log(`User already exists: ${user.email}`);
    }
    if (user.role === ROLES.ADMIN && !adminUser) {
      adminUser = user;
    }
  }

  for (const subjectData of DEMO_SUBJECTS) {
    const existing = await Subject.findOne({
      $or: [{ code: subjectData.code }, { name: subjectData.name }],
    });
    if (!existing) {
      await Subject.create({
        ...subjectData,
        createdBy: adminUser ? adminUser._id : undefined,
      });
      console.log(`Created subject: ${subjectData.code} - ${subjectData.name}`);
    } else {
      console.log(`Subject already exists: ${subjectData.name}`);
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

module.exports = { runSeed, DEMO_USERS, DEMO_SUBJECTS };
