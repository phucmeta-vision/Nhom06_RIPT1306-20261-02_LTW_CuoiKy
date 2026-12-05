require("dotenv").config();

const dns = require("dns");

// Sử dụng Google DNS cho Node.js
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const questionRoutes = require("./routes/questionRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Question Bank API
app.use("/api/questions", questionRoutes);

// Kiểm tra máy chủ
app.get("/", (req, res) => {
  res.send("PTIT EDU Backend is running!");
});

// Kết nối MongoDB và khởi chạy server
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Đã kết nối MongoDB thành công!");

    app.listen(PORT, () => {
      console.log(`Server đang chạy tại http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Lỗi kết nối MongoDB:", error.message);
  });