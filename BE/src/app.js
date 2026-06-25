const express = require('express');
const cors = require('cors'); // Nhớ cài npm i cors để frontend gọi được nhé
const app = express();

// Middlewares cơ bản để đọc dữ liệu JSON gửi lên
app.use(cors());
app.use(express.json());

// Import các router module
const applicationRouter = require('./modules/applications/application.routes');

// Khai báo đường dẫn API chính
app.use('/api/applications', applicationRouter);

// Đường dẫn kiểm tra nhanh
app.get('/api/test', (req, res) => {
  res.json({ success: true, message: "API Backend chạy ngon lành rồi bạn ơi!" });
});

module.exports = app;