import api from './api';

export const adminLogin = async (email, password) => {
  const response = await api.post('/auth/admin-login', { email, password });
  return response.data;
};

export const employeeLogin = async (email, password) => {
  const response = await api.post('/auth/employee-login', { email, password });
  return response.data;
};

export const registerUser = async (data) => {
  const response = await api.post('/auth/register', data);
  return response.data;
};

export const googleAuth = async (data) => {
  const response = await api.post('/auth/google', data);
  return response.data;
};

export const getAuthMeta = async () => {
  const response = await api.get('/auth/meta');
  return response.data;
};

export const getMe = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

export const updateProfile = async (data) => {
  const response = await api.put('/auth/profile', data);
  return response.data;
};

export const changePassword = async (data) => {
  const response = await api.put('/auth/change-password', data);
  return response.data;
};

