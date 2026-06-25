const { readDB, writeDB } = require('../../config/database');

const ApplicationRepository = {
  // Lấy tất cả hồ sơ kèm thông tin sinh viên
  getAll: () => {
    const db = readDB();
    return db.applications.map(app => {
      const student = db.students.find(s => s.id === app.student_id);
      return { ...app, student };
    });
  },

  // Tìm hồ sơ theo mã sinh viên
  getByStudentCode: (code) => {
    const db = readDB();
    const student = db.students.find(s => s.student_code === code);
    if (!student) return null;
    
    const app = db.applications.find(a => a.student_id === student.id);
    if (!app) return null;

    // Lấy thêm các minh chứng thuộc hồ sơ này
    const evidences = db.evidences.filter(e => e.application_id === app.id);
    const reviews = db.reviews.filter(r => r.application_id === app.id);

    return { ...app, student, evidences, reviews };
  },

  // Tạo mới hồ sơ và sinh viên cùng lúc
  create: (data) => {
    const db = readDB();
    
    // 1. Thêm sinh viên mới
    const newStudent = {
      id: db.students.length + 1,
      student_code: data.student_code,
      fullname: data.fullname,
      class_name: data.class_name,
      faculty: data.faculty,
      email: data.email,
      phone: data.phone
    };
    db.students.push(newStudent);

    // 2. Thêm hồ sơ mới gắn liền với sinh viên đó
    const newApp = {
      id: db.applications.length + 1,
      student_id: newStudent.id,
      target_level: data.target_level,
      school_year: data.school_year,
      status: 'Đang soạn',
      created_at: new Date().toISOString()
    };
    db.applications.push(newApp);

    writeDB(db);
    return { ...newApp, student: newStudent };
  },

  // Cập nhật trạng thái hồ sơ (Dành cho cán bộ xét duyệt)
  updateStatus: (id, status, feedback) => {
    const db = readDB();
    const appIndex = db.applications.findIndex(a => a.id === parseInt(id));
    if (appIndex === -1) return null;

    db.applications[appIndex].status = status;
    db.applications[appIndex].updated_at = new Date().toISOString();

    // Nếu có nhận xét thì lưu vào bảng reviews
    if (feedback) {
      db.reviews.push({
        id: db.reviews.length + 1,
        application_id: parseInt(id),
        reviewer_name: 'Cán bộ xét duyệt',
        feedback: feedback,
        status_changed_to: status,
        created_at: new Date().toISOString()
      });
    }

    writeDB(db);
    return db.applications[appIndex];
  }
};

module.exports = ApplicationRepository;