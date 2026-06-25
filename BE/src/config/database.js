const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const dbFilePath = path.resolve(__dirname, '../../database_mock.json');

const readDB = () => {
  return JSON.parse(fs.readFileSync(dbFilePath, 'utf-8'));
};

const writeDB = (data) => {
  fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2), 'utf-8');
};

// Truyền toàn bộ chuỗi kết nối trực tiếp vào đây để Node.js tự xử lý tự động
const connectionString = 'postgresql://neondb_owner:npg_ySnRhZP34YJg@ep-twilight-cell-atarb6wb-pooler.c-9.us-east-1.aws.neon.tech/5good?sslmode=require&channel_binding=require';

const pool = new Pool({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false // Bắt buộc để kết nối an toàn với Neon Cloud
  }
});

pool.connect((err, client, release) => {
  if (err) {
    return console.error('❌ Kết nối PostgreSQL Cloud thất bại:', err.stack);
  }
  console.log('✅ [DATABASE] Đã kết nối thành công tới Database PostgreSQL thật trên Cloud!');
  release();
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  readDB,
  writeDB,
};