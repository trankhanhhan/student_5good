const ApplicationService = require('./application.service');

const ApplicationController = {
  // GET /api/applications
  getAll: async (req, res) => {
    try {
      const data = ApplicationService.getAllApplications();
      res.json({ success: true, data });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // GET /api/applications/:studentCode
  getByCode: async (req, res) => {
    try {
      const data = ApplicationService.getApplicationByStudentCode(req.params.studentCode);
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ!' });
      res.json({ success: true, data });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // POST /api/applications
  create: async (req, res) => {
    try {
      const data = ApplicationService.createApplication(req.body);
      res.status(201).json({ success: true, message: 'Tạo hồ sơ thành công!', data });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // PUT /api/applications/:id/review
  review: async (req, res) => {
    try {
      const { status, feedback } = req.body;
      const data = ApplicationService.reviewApplication(req.params.id, status, feedback);
      if (!data) return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ cần duyệt!' });
      res.json({ success: true, message: 'Cập nhật trạng thái hồ sơ thành công!', data });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
};

module.exports = ApplicationController;