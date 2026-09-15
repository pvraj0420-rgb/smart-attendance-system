import api from './api';

export const adminLogin = async (email, password) => {
  const response = await api.post('/auth/admin-login', { email, password });
  return response.data;
};

export const employeeLogin = async (email, password) => {
  const response = await api.post('/auth/employee-login', { email, password });
  return response.data;
};

export const getMe = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};
