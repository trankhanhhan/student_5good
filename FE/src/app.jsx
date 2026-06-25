import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/applications';

function App() {
  // Quản lý vai trò (Sinh viên / Cán bộ)
  const [role, setRole] = useState(() => localStorage.getItem('user_role') || ''); 
  const [currentTab, setCurrentTab] = useState('dashboard'); // Điều hướng menu bên trong vai trò
  
  // State Sinh viên
  const [studentCodeSearch, setStudentCodeSearch] = useState('');
  const [studentApp, setStudentApp] = useState(null);
  const [formData, setFormData] = useState({
    student_code: '', fullname: '', class_name: '', faculty: '', email: '', phone: '', target_level: 'Cấp Trường', school_year: '2025-2026'
  });

  // State Cán bộ
  const [officerApps, setOfficerApps] = useState([]);
  const [filteredApps, setFilteredApps] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [reviewData, setReviewData] = useState({ status: 'Đã duyệt', feedback: '' });
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const [searchTerm, setSearchTerm] = useState('');
  
  // State dùng chung
  const [loading, setLoading] = useState(false);

  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    localStorage.setItem('user_role', selectedRole);
    setStudentApp(null);
    setSelectedApp(null);
    setCurrentTab('dashboard');
  };

  // --- LOGIC SINH VIÊN ---
  const handleFindApplication = async () => {
    if (!studentCodeSearch.trim()) return alert('Vui lòng nhập Mã số sinh viên!');
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/${studentCodeSearch}`);
      if (res.data.success) {
        setStudentApp(res.data.data);
      }
    } catch (err) {
      setStudentApp(null);
      alert('Không tìm thấy hồ sơ với mã SV này. Bạn hãy chuyển sang tab "Tạo hồ sơ"!');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateApplication = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(API_URL, formData);
      if (res.data.success) {
        alert('Nộp hồ sơ xét duyệt Sinh viên 5 Tốt thành công!');
        setStudentApp(res.data.data);
        setCurrentTab('dashboard');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Có lỗi khi nộp hồ sơ!');
    } finally {
      setLoading(false);
    }
  };

  // --- LOGIC CÁN BỘ ---
  const fetchOfficerApplications = async () => {
    setLoading(true);
    try {
      const res = await axios.get(API_URL);
      if (res.data.success) {
        setOfficerApps(res.data.data);
        setFilteredApps(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (role === 'officer') {
      fetchOfficerApplications();
    }
  }, [role]);

  // Bộ lọc và tìm kiếm dành cho cán bộ
  useEffect(() => {
    let result = officerApps;
    if (statusFilter !== 'Tất cả') {
      result = result.filter(app => app.status === statusFilter);
    }
    if (searchTerm.trim() !== '') {
      result = result.filter(app => 
        app.student?.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.student?.student_code.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredApps(result);
  }, [statusFilter, searchTerm, officerApps]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;
    setLoading(true);
    try {
      const res = await axios.put(`${API_URL}/${selectedApp.id}/review`, reviewData);
      if (res.data.success) {
        alert('Cập nhật trạng thái và lưu nhận xét thành công!');
        setSelectedApp(null);
        fetchOfficerApplications();
      }
    } catch (err) {
      alert('Lỗi hệ thống khi duyệt!');
    } finally {
      setLoading(false);
    }
  };

  // Hàm hiển thị màu sắc Badge trạng thái chuẩn chỉ công vụ
  const getStatusBadge = (status) => {
    const styles = {
      'Đang soạn': { bg: '#e2e8f0', color: '#4a5568' },
      'Đã gửi': { bg: '#ebf8ff', color: '#2b6cb0' },
      'Cần bổ sung': { bg: '#fffaf0', color: '#dd6b20' },
      'Đã duyệt': { bg: '#f0fff4', color: '#38a169' },
      'Từ chối': { bg: '#fff5f5', color: '#e53e3e' }
    };
    const current = styles[status] || styles['Đang soạn'];
    return (
      <span style={{ backgroundColor: current.bg, color: current.color, padding: '4px 10px', borderRadius: '12px', fontSize: '13px', fontWeight: 'bold', border: `1px solid ${current.color}33` }}>
        {status}
      </span>
    );
  };

  // Hàm tính toán số liệu Thống kê Dashboard cho Cán bộ
  const getStats = () => {
    return {
      total: officerApps.length,
      pending: officerApps.filter(a => a.status === 'Đã gửi').length,
      success: officerApps.filter(a => a.status === 'Đã duyệt').length,
      fix: officerApps.filter(a => a.status === 'Cần bổ sung').length
    };
  };

  return (
    <div className="admin-wrapper">
      
      {/* SIDEBAR ĐIỀU HƯỚNG BÊN TRÁI */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="icon">🏛️</div>
          <div>
            <h1 style={{ fontSize: '16px', margin: 0, color: '#fff' }}>ĐẠI HỌC ĐÀ NẴNG</h1>
            <small style={{ color: '#93c5fd', fontSize: '11px' }}>Hệ thống Quản lý 5 Tốt</small>
          </div>
        </div>

        <div className="role-selector-box">
          <label>VAI TRÒ HỆ THỐNG</label>
          <select value={role} onChange={(e) => handleRoleChange(e.target.value)}>
            <option value="">-- Chọn vai trò làm việc --</option>
            <option value="student">🎓 Cổng Sinh Viên</option>
            <option value="officer">🏢 Ban Xét Duyệt (Cán bộ)</option>
          </select>
        </div>

        {role && (
          <nav className="menu">
            <span className="menu-group">CHỨC NĂNG CHÍNH</span>
            <button className={`menu-item ${currentTab === 'dashboard' ? 'active' : ''}`} onClick={() => setCurrentTab('dashboard')}>
              📊 {role === 'student' ? 'Tổng quan hồ sơ' : 'Bảng thống kê chung'}
            </button>
            {role === 'student' && (
              <button className={`menu-item ${currentTab === 'form' ? 'active' : ''}`} onClick={() => setCurrentTab('form')}>
                📝 Đăng ký xét danh hiệu
              </button>
            )}
          </nav>
        )}
      </aside>

      {/* KHU VỰC NỘI DUNG CHÍNH BÊN PHẢI */}
      <main className="main-content">
        <header className="topbar">
          <h2>Hệ thống Thu thập & Thẩm định Hồ sơ điện tử "Sinh viên 5 Tốt"</h2>
          {loading && <span className="loading-indicator">⏳ Đang đồng bộ database dữ liệu...</span>}
        </header>

        <div className="content-inner">
          {/* NẾU CHƯA CHỌN VAI TRÒ */}
          {!role && (
            <div className="empty-card">
              <span style={{ fontSize: '48px' }}>🏢</span>
              <h3>CỔNG THÔNG TIN XÉT DUYỆT ĐIỆN TỬ TẬP TRUNG</h3>
              <p>Hệ thống hỗ trợ tự động hóa luồng tiếp nhận minh chứng và thẩm định danh hiệu trực tuyến.</p>
              <p style={{ color: '#ef4444', fontWeight: 'bold' }}>Vui lòng chọn Vai trò ở thanh Sidebar bên trái để truy cập hệ thống nghiệp vụ.</p>
            </div>
          )}

          {/* ================= KHU VỰC SINH VIÊN ================= */}
          {role === 'student' && (
            <div>
              {currentTab === 'dashboard' && (
                <div className="card">
                  <h3 className="card-title">🔍 Tra cứu tiến độ hồ sơ cá nhân</h3>
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                    <input type="text" placeholder="Nhập mã số sinh viên (Ví dụ: SV25001)" value={studentCodeSearch} onChange={e => setStudentCodeSearch(e.target.value)} style={{ flex: 1, padding: '10px' }} />
                    <button className="btn btn-primary" onClick={handleFindApplication}>Kiểm tra dữ liệu</button>
                  </div>

                  {studentApp ? (
                    <div className="profile-display">
                      <div className="profile-header">
                        <h4>THÔNG TIN SINH VIÊN ĐĂNG KÝ</h4>
                        {getStatusBadge(studentApp.status)}
                      </div>
                      <div className="grid-2">
                        <p><strong>Họ và tên:</strong> {studentApp.student?.fullname}</p>
                        <p><strong>Mã sinh viên:</strong> {studentApp.student?.student_code}</p>
                        <p><strong>Lớp sinh hoạt:</strong> {studentApp.student?.class_name}</p>
                        <p><strong>Khoa đào tạo:</strong> {studentApp.student?.faculty}</p>
                        <p><strong>Cấp xét đề nghị:</strong> <mark>{studentApp.target_level}</mark></p>
                        <p><strong>Năm xét duyệt:</strong> {studentApp.school_year}</p>
                      </div>

                      <h4 style={{ marginTop: '20px', color: '#1e3a8a', borderBottom: '1px solid #e2e8f0', paddingBottom: '5px' }}>📋 TÌNH TRẠNG 5 TIÊU CHÍ MINH CHỨNG CHI TIẾT</h4>
                      <div className="criteria-list">
                        <div className="criteria-item success"><span>✅ 1. Đạo đức tốt</span> <small>Đã xác thực (Đoàn viên Xuất sắc)</small></div>
                        <div className="criteria-item success"><span>✅ 2. Học tập tốt</span> <small>Đã ghi nhận (GPA Đạt 3.6)</small></div>
                        <div className="criteria-item warning"><span>⚠️ 3. Thể lực tốt</span> <small>Cần bổ sung minh chứng giải chạy hoặc thể thao</small></div>
                        <div className="criteria-item danger"><span>❌ 4. Tình nguyện tốt</span> <small>Chưa nộp minh chứng tham gia hiến máu/mùa hè xanh</small></div>
                        <div className="criteria-item success"><span>✅ 5. Hội nhập tốt</span> <small>Đã ghi nhận (Chứng chỉ Anh văn TOEIC / C++ / Tiếng Nhật)</small></div>
                      </div>

                      {studentApp.reviews && studentApp.reviews.length > 0 && (
                        <div className="feedback-box">
                          <h5>💬 Ý kiến phản hồi mang tính pháp lý của Hội đồng xét duyệt:</h5>
                          {studentApp.reviews.map((rev, i) => (
                            <p key={i}><strong>[{rev.reviewer_name}]:</strong> {rev.feedback} <em>(Hồ sơ chuyển về: {rev.status_changed_to})</em></p>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="empty-state">Chưa thực hiện truy vấn. Nhập mã SV của bạn hoặc bấm sang tab bên cạnh để đăng ký hồ sơ xét tuyển mới.</div>
                  )}
                </div>
              )}

              {currentTab === 'form' && (
                <div className="card">
                  <h3 className="card-title">📝 Khai báo hồ sơ đề nghị xét tặng Danh hiệu Sinh viên 5 Tốt</h3>
                  <form onSubmit={handleCreateApplication}>
                    <div className="grid-2">
                      <div className="form-group"><label>Mã số sinh viên (*)</label><input required type="text" placeholder="SV25..." value={formData.student_code} onChange={e => setFormData({...formData, student_code: e.target.value})} /></div>
                      <div className="form-group"><label>Họ và tên sinh viên (*)</label><input required type="text" placeholder="Nguyễn Văn A" value={formData.fullname} onChange={e => setFormData({...formData, fullname: e.target.value})} /></div>
                      <div className="form-group"><label>Lớp sinh hoạt (*)</label><input required type="text" placeholder="K25-KHDL..." value={formData.class_name} onChange={e => setFormData({...formData, class_name: e.target.value})} /></div>
                      <div className="form-group"><label>Khoa chủ quản (*)</label><input required type="text" placeholder="Khoa Công nghệ thông tin" value={formData.faculty} onChange={e => setFormData({...formData, faculty: e.target.value})} /></div>
                      <div className="form-group"><label>Địa chỉ Email cá nhân (*)</label><input required type="email" placeholder="sv@school.edu.vn" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
                      <div className="form-group"><label>Số điện thoại liên lạc</label><input type="text" placeholder="09..." value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
                      <div className="form-group">
                        <label>Cấp bậc đăng ký xét duyệt</label>
                        <select value={formData.target_level} onChange={e => setFormData({...formData, target_level: e.target.value})}>
                          <option value="Cấp Trường">Cấp Trường (Bách Khoa Đà Nẵng)</option>
                          <option value="Cấp Tỉnh/Thành Phố">Cấp Tỉnh/Thành Phố (Đà Nẵng)</option>
                          <option value="Cấp Trung Ương">Cấp Trung Ương</option>
                        </select>
                      </div>
                      <div className="form-group"><label>Năm học đề nghị</label><input type="text" value={formData.school_year} onChange={e => setFormData({...formData, school_year: e.target.value})} /></div>
                    </div>
                    <div style={{ marginTop: '20px', textAlign: 'right' }}>
                      <button type="submit" className="btn btn-success">🚀 Ký số & Gửi Hồ Sơ Lên Hội Đồng</button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* ================= KHU VỰC CÁN BỘ DUYỆT ================= */}
          {role === 'officer' && (
            <div>
              {/* Khối Thống kê dạng Card Thống kê Chuyên nghiệp */}
              <div className="stats-grid">
                <div className="stat-card"><h3>{getStats().total}</h3><p>Tổng số hồ sơ nhận</p></div>
                <div className="stat-card" style={{ borderLeftColor: '#3b82f6' }}><h3>{getStats().pending}</h3><p>Chờ thẩm định</p></div>
                <div className="stat-card" style={{ borderLeftColor: '#ef4444' }}><h3>{getStats().fix}</h3><p>Cần bổ sung gấp</p></div>
                <div className="stat-card" style={{ borderLeftColor: '#10b981' }}><h3>{getStats().success}</h3><p>Đã duyệt Đạt danh hiệu</p></div>
              </div>

              <div className="grid-split" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px', marginTop: '20px' }}>
                {/* Danh sách hồ sơ bên trái */}
                <div className="card">
                  <h3 className="card-title">📂 Danh sách hồ sơ đề nghị thẩm định</h3>
                  
                  {/* Bộ lọc tìm kiếm cấp cao */}
                  <div className="filter-bar" style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                    <input type="text" placeholder="🔍 Tìm tên hoặc mã số SV..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{ padding: '8px', flex: 1 }} />
                    <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ padding: '8px', width: '160px' }}>
                      <option value="Tất cả">Tất cả trạng thái</option>
                      <option value="Đã gửi">Đã gửi</option>
                      <option value="Cần bổ sung">Cần bổ sung</option>
                      <option value="Đã duyệt">Đã duyệt</option>
                      <option value="Từ chối">Từ chối</option>
                    </select>
                  </div>

                  {filteredApps.length === 0 ? <div className="empty-state">Không tìm thấy bản ghi hồ sơ nào trùng khớp hệ thống.</div> : (
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Mã Sinh Viên</th>
                          <th>Họ và Tên</th>
                          <th>Cấp Xét</th>
                          <th>Trạng Thái</th>
                          <th style={{ textAlign: 'center' }}>Hành động</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredApps.map(app => (
                          <tr key={app.id} className={selectedApp?.id === app.id ? 'selected-row' : ''}>
                            <td><strong>{app.student?.student_code}</strong></td>
                            <td>{app.student?.fullname}</td>
                            <td><small>{app.target_level}</small></td>
                            <td>{getStatusBadge(app.status)}</td>
                            <td style={{ textAlign: 'center' }}>
                              <button className="btn btn-primary btn-sm" onClick={() => setSelectedApp(app)}>Thẩm định</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Form xử lý thẩm định hồ sơ bên phải */}
                <div className="card">
                  <h3 className="card-title">📝 Biên bản thẩm định & Góp ý nội bộ</h3>
                  {selectedApp ? (
                    <div className="review-box">
                      <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '6px', marginBottom: '15px', borderLeft: '4px solid #1e3a8a' }}>
                        <p style={{ margin: '0 0 5px 0' }}><strong>Đối tượng:</strong> {selectedApp.student?.fullname}</p>
                        <p style={{ margin: '0 0 5px 0' }}><strong>Mã SV:</strong> {selectedApp.student?.student_code} | Lớp: {selectedApp.student?.class_name}</p>
                        <p style={{ margin: '0' }}><strong>Hồ sơ đăng ký:</strong> Cấp bậc {selectedApp.target_level}</p>
                      </div>

                      <form onSubmit={handleReviewSubmit}>
                        <div className="form-group">
                          <label>Quyết định của Hội đồng xét duyệt:</label>
                          <select value={reviewData.status} onChange={e => setReviewData({...reviewData, status: e.target.value})}>
                            <option value="Đã duyệt">🟢 ĐẠT - Phê duyệt cấp danh hiệu</option>
                            <option value="Cần bổ sung">🟡 Yêu cầu bổ sung thêm minh chứng</option>
                            <option value="Từ chối">🔴 KHÔNG ĐẠT - Bác bỏ hồ sơ</option>
                          </select>
                        </div>
                        <div className="form-group">
                          <label>Nội dung nhận xét / Lý do pháp lý:</label>
                          <textarea required rows="5" placeholder="Nhập căn cứ chứng nhận đạt hoặc chỉ rõ tiêu chí nào sinh viên còn thiếu để họ nộp lại..." value={reviewData.feedback} onChange={e => setReviewData({...reviewData, feedback: e.target.value})}></textarea>
                        </div>
                        <button type="submit" className="btn btn-danger" style={{ width: '100%', padding: '12px', fontSize: '14px', fontWeight: 'bold' }}>✍️ KÝ ĐIỆN TỬ & LƯU PHÊ DUYỆT</button>
                      </form>
                    </div>
                  ) : (
                    <div className="empty-state" style={{ paddingTop: '50px' }}>Vui lòng chọn một sinh viên từ danh sách bên trái để tiến hành mở biên bản thẩm định hồ sơ điện tử.</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

    </div>
  );
}

export default App;