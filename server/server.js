require('dotenv').config();
const dns = require('dns');

// Sử dụng Google DNS cho Node.js (tránh lỗi SRV khi kết nối MongoDB Atlas)
dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    console.log('Đã kết nối MongoDB thành công!');
    app.listen(PORT, () => {
      console.log(`Server đang chạy tại http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Lỗi kết nối MongoDB:', error.message);
    process.exit(1);
  });
