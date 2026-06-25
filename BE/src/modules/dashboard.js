const express = require('express');
const router = express.Router();
const db = require('../config/database'); // Gọi file kết nối database database.js

// 1. API lấy số liệu tổng quan các trạng thái hồ sơ (Dùng cho Dashboard cán bộ)
router.get('/stats', async (req, res) => {
  try {
    const queryText = `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'Đang soạn' THEN 1 END) as drafting,
        COUNT(CASE WHEN status = 'Đã gửi' THEN 1 END) as submitted,
        COUNT(CASE WHEN status = 'Cần bổ sung' THEN 1 END) as pending,
        COUNT(CASE WHEN status = 'Đã duyệt' THEN 1 END) as approved,
        COUNT(CASE WHEN status = 'Từ chối' THEN 1 END) as rejected
      FROM applications
    `;
    const result = await db.query(queryText);
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// 2. API lấy danh sách toàn bộ hồ sơ ứng viên
router.get('/applications', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM applications ORDER BY created_at DESC');
    res.json({ success: true, data: result.rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;