const ApplicationRepository = require('./application.repository');

const ApplicationService = {
  getAllApplications: () => {
    return ApplicationRepository.getAll();
  },

  getApplicationByStudentCode: (code) => {
    return ApplicationRepository.getByStudentCode(code);
  },

  createApplication: (data) => {
    // Logic kiểm tra dữ liệu đầu vào cơ bản
    if (!data.student_code || !data.fullname || !data.email) {
      throw new Error('Thiếu thông tin bắt buộc (Mã SV, Họ tên, Email)!');
    }
    return ApplicationRepository.create(data);
  },

  reviewApplication: (id, status, feedback) => {
    const validStatuses = ['Đang soạn', 'Đã gửi', 'Cần bổ sung', 'Đã duyệt', 'Từ chối'];
    if (!validStatuses.includes(status)) {
      throw new Error('Trạng thái chuyển đổi không hợp lệ!');
    }
    return ApplicationRepository.updateStatus(id, status, feedback);
  }
};

module.exports = ApplicationService;