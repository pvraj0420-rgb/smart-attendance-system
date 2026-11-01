import api from '../api';

export const getEmployeeDashboard = async () => {
  const response = await api.get('/employee/dashboard');
  return response.data;
};

export const clockIn = async (payload) => {
  const response = await api.post('/employee/attendance/check-in', payload);
  return response.data;
};

export const clockOut = async (payload) => {
  const response = await api.post('/employee/attendance/check-out', payload);
  return response.data;
};

export const getMyAttendanceHistory = async () => {
  const response = await api.get('/employee/attendance/history');
  return response.data;
};

export const getMyLeaves = async () => {
  const response = await api.get('/employee/leaves');
  return response.data;
};

export const applyLeave = async (data) => {
  const response = await api.post('/employee/leaves/apply', data);
  return response.data;
};

export const cancelLeave = async (id) => {
  const response = await api.put(`/employee/leaves/${id}/cancel`);
  return response.data;
};

export const getMyPayroll = async () => {
  const response = await api.get('/employee/payroll');
  return response.data;
};

export const getHolidays = async (year) => {
  const targetYear = year || new Date().getFullYear();
  const response = await api.get(`/holidays?year=${targetYear}`);
  return response.data;
};

export const sendAIChatQuery = async (query) => {
  const response = await api.post('/ai/chat', { query });
  return response.data;
};

// Notifications
export const getMyNotifications = async (params = {}) => {
  const response = await api.get('/notifications/my', { params });
  return response.data;
};

export const getUnreadNotificationCount = async () => {
  const response = await api.get('/notifications/unread-count');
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
