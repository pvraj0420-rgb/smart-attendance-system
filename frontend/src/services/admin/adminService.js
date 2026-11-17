import api from '../api';

// Dashboard
export const getAdminDashboard = async () => {
  const response = await api.get('/admin/dashboard');
  return response.data;
};

// Employees
export const getEmployees = async () => {
  const response = await api.get('/admin/employees');
  return response.data;
};

export const getEmployeeById = async (id) => {
  const response = await api.get(`/admin/employees/${id}`);
  return response.data;
};

export const createEmployee = async (data) => {
  const response = await api.post('/admin/employees', data);
  return response.data;
};

export const bulkImportEmployees = async (records) => {
  const response = await api.post('/admin/employees/import', { records });
  return response.data;
};

export const updateEmployee = async (id, data) => {
  const response = await api.put(`/admin/employees/${id}`, data);
  return response.data;
};

export const deleteEmployee = async (id) => {
  const response = await api.delete(`/admin/employees/${id}`);
  return response.data;
};

// Departments
export const getDepartments = async () => {
  const response = await api.get('/admin/departments');
  return response.data;
};

export const getDepartmentById = async (id) => {
  const response = await api.get(`/admin/departments/${id}`);
  return response.data;
};

export const getDepartmentStaff = async (id) => {
  const response = await api.get(`/admin/departments/${id}/staff`);
  return response.data;
};

export const assignDepartmentStaff = async (id, employeeId) => {
  const response = await api.post(`/admin/departments/${id}/staff`, { employee_id: employeeId });
  return response.data;
};

export const removeDepartmentStaff = async (id, employeeId) => {
  const response = await api.delete(`/admin/departments/${id}/staff/${employeeId}`);
  return response.data;
};

export const createDepartment = async (data) => {
  const response = await api.post('/admin/departments', data);
  return response.data;
};

export const updateDepartment = async (id, data) => {
  const response = await api.put(`/admin/departments/${id}`, data);
  return response.data;
};

export const deleteDepartment = async (id) => {
  const response = await api.delete(`/admin/departments/${id}`);
  return response.data;
};

// Designations
export const getDesignations = async () => {
  const response = await api.get('/admin/designations');
  return response.data;
};

export const createDesignation = async (data) => {
  const response = await api.post('/admin/designations', data);
  return response.data;
};

export const updateDesignation = async (id, data) => {
  const response = await api.put(`/admin/designations/${id}`, data);
  return response.data;
};

export const deleteDesignation = async (id) => {
  const response = await api.delete(`/admin/designations/${id}`);
  return response.data;
};

// Branches
export const getBranches = async () => {
  const response = await api.get('/admin/branches');
  return response.data;
};

export const createBranch = async (data) => {
  const response = await api.post('/admin/branches', data);
  return response.data;
};

export const updateBranch = async (id, data) => {
  const response = await api.put(`/admin/branches/${id}`, data);
  return response.data;
};

export const deleteBranch = async (id) => {
  const response = await api.delete(`/admin/branches/${id}`);
  return response.data;
};

// Shifts
export const getShifts = async () => {
  const response = await api.get('/admin/shifts');
  return response.data;
};

export const createShift = async (data) => {
  const response = await api.post('/admin/shifts', data);
  return response.data;
};

export const updateShift = async (id, data) => {
  const response = await api.put(`/admin/shifts/${id}`, data);
  return response.data;
};

export const deleteShift = async (id) => {
  const response = await api.delete(`/admin/shifts/${id}`);
  return response.data;
};

// Attendance
export const getAttendance = async (params = {}) => {
  const response = await api.get('/admin/attendance', { params });
  return response.data;
};

export const manualPunchOverride = async (data) => {
  const response = await api.post('/admin/attendance/manual', data);
  return response.data;
};

export const getQRCodeToken = async (branchId = 1) => {
  const response = await api.get(`/admin/attendance/qr-token?branch_id=${branchId}`);
  return response.data;
};

export const getAttendanceLogs = async () => {
  const response = await api.get('/admin/attendance/logs');
  return response.data;
};

export const updateAttendance = async (id, data) => {
  const response = await api.put(`/admin/attendance/${id}`, data);
  return response.data;
};

export const deleteAttendance = async (id) => {
  const response = await api.delete(`/admin/attendance/${id}`);
  return response.data;
};

// Leaves
export const getLeaves = async () => {
  const response = await api.get('/admin/leaves');
  return response.data;
};

export const updateLeaveStatus = async (id, status, rejection_reason = '') => {
  const response = await api.put(`/admin/leaves/${id}`, { status, rejection_reason });
  return response.data;
};

export const getLeaveTypes = async () => {
  const response = await api.get('/admin/leaves/types');
  return response.data;
};

// Holidays
export const getHolidays = async (year) => {
  const targetYear = year || new Date().getFullYear();
  const response = await api.get(`/holidays?year=${targetYear}`);
  return response.data;
};

export const createHoliday = async (data) => {
  const response = await api.post('/holidays/custom', data);
  return response.data;
};

export const deleteHoliday = async (id) => {
  const response = await api.delete(`/holidays/${id}`);
  return response.data;
};

export const syncHolidays = async (year) => {
  const targetYear = year || new Date().getFullYear();
  const response = await api.post('/holidays/sync', { year: targetYear });
  return response.data;
};

// Payroll
export const getPayroll = async (params = {}) => {
  const response = await api.get('/admin/payroll', { params });
  return response.data;
};

export const generatePayroll = async (data) => {
  const response = await api.post('/admin/payroll/generate', data);
  return response.data;
};

export const updatePayrollStatus = async (id, status) => {
  const response = await api.put(`/admin/payroll/${id}/status`, { status });
  return response.data;
};

// Reports
export const getAttendanceReport = async (params = {}) => {
  const response = await api.get('/admin/reports/attendance', { params });
  return response.data;
};

export const getDepartmentReport = async () => {
  const response = await api.get('/admin/reports/departments');
  return response.data;
};

export const importAttendanceReport = async (data) => {
  const response = await api.post('/admin/reports/import', data);
  return response.data;
};

// AI Insights & Chat
export const getAIInsights = async () => {
  const response = await api.get('/admin/ai/insights');
  return response.data;
};

export const sendAIChatQuery = async (query) => {
  const response = await api.post('/ai/chat', { query });
  return response.data;
};

// Settings
export const getSettings = async () => {
  const response = await api.get('/admin/settings');
  return response.data;
};

export const updateSettings = async (settings) => {
  const response = await api.put('/admin/settings', { settings });
  return response.data;
};

// Logs
export const getAuditLogs = async () => {
  const response = await api.get('/admin/logs/audit');
  return response.data;
};

export const getLoginLogs = async () => {
  const response = await api.get('/admin/logs/login');
  return response.data;
};

// Notifications & Announcements
export const getNotifications = async (params = {}) => {
  const response = await api.get('/admin/notifications', { params });
  return response.data;
};

export const getMyNotifications = async (params = {}) => {
  const response = await api.get('/notifications/my', { params });
  return response.data;
};

export const getUnreadNotificationCount = async () => {
  const response = await api.get('/notifications/unread-count');
  return response.data;
};

export const validateEmployeeCode = async (code) => {
  const response = await api.get(`/notifications/validate-employee/${encodeURIComponent(code)}`);
  return response.data;
};

export const getRecipientSummary = async () => {
  const response = await api.get('/admin/notifications/recipients-summary');
  return response.data;
};

export const getNotificationRecipients = async (id) => {
  const response = await api.get(`/admin/notifications/${id}/recipients`);
  return response.data;
};

export const createNotification = async (data) => {
  const response = await api.post('/admin/notifications', data);
  return response.data;
};

export const markNotificationRead = async (id) => {
  const response = await api.put(`/notifications/${id}/read`);
  return response.data;
};

export const markAllNotificationsRead = async () => {
  const response = await api.put('/notifications/read-all');
  return response.data;
};

export const deleteNotification = async (id) => {
  const response = await api.delete(`/admin/notifications/${id}`);
  return response.data;
};

export const getAnnouncements = async () => {
  const response = await api.get('/admin/announcements');
  return response.data;
};

export const createAnnouncement = async (data) => {
  const response = await api.post('/admin/announcements', data);
  return response.data;
};

// Scheduler triggers
export const triggerScheduler = async (type) => {
  const endpoint =
    type === 'late'
      ? '/admin/scheduler/mark-late'
      : type === 'cutoff'
        ? '/admin/scheduler/cutoff-absent'
        : '/admin/scheduler/calc-hours';
  const response = await api.post(endpoint);
  return response.data;
};

// Roles & Permissions Management
export const getRoles = async () => {
  const response = await api.get('/admin/roles');
  return response.data;
};

export const createRole = async (data) => {
  const response = await api.post('/admin/roles', data);
  return response.data;
};

export const updateRole = async (id, data) => {
  const response = await api.put(`/admin/roles/${id}`, data);
  return response.data;
};

export const deleteRole = async (id) => {
  const response = await api.delete(`/admin/roles/${id}`);
  return response.data;
};

export const getPermissions = async () => {
  const response = await api.get('/admin/permissions');
  return response.data;
};

export const getRolePermissions = async (roleId) => {
  const response = await api.get(`/admin/roles/${roleId}/permissions`);
  return response.data;
};

export const updateRolePermissions = async (roleId, permissionIds) => {
  const response = await api.put(`/admin/roles/${roleId}/permissions`, {
    permission_ids: permissionIds,
  });
  return response.data;
};

// User Access Management (Individual Roles & Overrides)
export const getUsers = async () => {
  const response = await api.get('/admin/users');
  return response.data;
};

export const createUserAccount = async (userData) => {
  const response = await api.post('/admin/users', userData);
  return response.data;
};

export const getUserAccessDetails = async (userId) => {
  const response = await api.get(`/admin/users/${userId}/access`);
  return response.data;
};

export const updateUserRole = async (userId, roleId) => {
  const response = await api.put(`/admin/users/${userId}/role`, { role_id: roleId });
  return response.data;
};

export const updateUserPermissions = async (userId, overrides) => {
  const response = await api.put(`/admin/users/${userId}/permissions`, { overrides });
  return response.data;
};

export const updateUserStatus = async (userId, status) => {
  const response = await api.put(`/admin/users/${userId}/status`, { status });
  return response.data;
};

export const deleteUser = async (userId) => {
  const response = await api.delete(`/admin/users/${userId}`);
  return response.data;
};

// Bulk Import Services
export const bulkImportDepartments = async (records) => {
  const response = await api.post('/admin/departments/import', { records });
  return response.data;
};

export const bulkImportDesignations = async (records) => {
  const response = await api.post('/admin/designations/import', { records });
  return response.data;
};

export const bulkImportBranches = async (records) => {
  const response = await api.post('/admin/branches/import', { records });
  return response.data;
};

export const bulkImportShifts = async (records) => {
  const response = await api.post('/admin/shifts/import', { records });
  return response.data;
};

export const bulkImportAttendance = async (records) => {
  const response = await api.post('/admin/attendance/import', { records });
  return response.data;
};

export const bulkImportHolidays = async (records) => {
  const response = await api.post('/admin/holidays/import', { records });
  return response.data;
};

// Legal Pages Management
export const getAdminLegalPages = async () => {
  const response = await api.get('/admin/legal-pages');
  return response.data;
};

export const getAdminLegalPageByKey = async (key) => {
  const response = await api.get(`/admin/legal-pages/${key}`);
  return response.data;
};

export const updateLegalPage = async (key, data) => {
  const response = await api.put(`/admin/legal-pages/${key}`, data);
  return response.data;
};

export const publishLegalPage = async (key, data) => {
  const response = await api.post(`/admin/legal-pages/${key}/publish`, data);
  return response.data;
};

// Support FAQs Management
export const getAdminFaqs = async () => {
  const response = await api.get('/admin/faqs');
  return response.data;
};

export const createFaq = async (data) => {
  const response = await api.post('/admin/faqs', data);
  return response.data;
};

export const updateFaq = async (id, data) => {
  const response = await api.put(`/admin/faqs/${id}`, data);
  return response.data;
};

export const deleteFaq = async (id) => {
  const response = await api.delete(`/admin/faqs/${id}`);
  return response.data;
};

// Support Tickets Management
export const getAdminTickets = async () => {
  const response = await api.get('/admin/support/tickets');
  return response.data;
};

export const updateTicketStatus = async (id, data) => {
  const response = await api.put(`/admin/support/tickets/${id}/status`, data);
  return response.data;
};


