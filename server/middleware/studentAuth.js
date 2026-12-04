// Chỉ Student được dùng /api/attempts. Dùng lại requireAuth/getUserId của TV3 (examAuth.js)
const mongoose = require('mongoose');
const { getUserId } = require('./examAuth');

const norm = (v) => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s_-]+/g, '');
const STUDENT_ROLES = ['student', 'sinhvien', 'thisinh', 'hocsinh'];

function requireStudent(req, res, next) {
  const u = req.user || {};
  const roles = [u.role?.name || u.role, u.userRole, ...(Array.isArray(u.roles) ? u.roles : [])].filter(Boolean).map(norm);
  if (!roles.some((r) => STUDENT_ROLES.includes(r))) {
    return res.status(403).json({ success: false, message: 'Chỉ thí sinh được sử dụng chức năng này.' });
  }
  const id = getUserId(u);
  if (!id || !mongoose.isValidObjectId(String(id))) {
    return res.status(401).json({ success: false, message: 'Phiên đăng nhập không hợp lệ.' });
  }
  req.studentId = String(id); // luôn lấy từ token, không nhận từ client
  return next();
}

module.exports = { requireStudent };