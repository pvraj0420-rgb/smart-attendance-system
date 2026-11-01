import React, { createContext, useState, useEffect } from 'react';
import {
  adminLogin as apiAdminLogin,
  employeeLogin as apiEmployeeLogin,
  registerUser as apiRegisterUser,
  googleAuth as apiGoogleAuth,
  getMe,
} from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await getMe();
          if (res?.data?.user) {
            setUser(res.data.user);
          }
        } catch (err) {
          logout();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [token]);

  const loginAsAdmin = async (email, password) => {
    const res = await apiAdminLogin(email, password);
    if (res?.data?.token) {
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
  };

  const loginAsEmployee = async (email, password) => {
    const res = await apiEmployeeLogin(email, password);
    if (res?.data?.token) {
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
  };

  const register = async (formData) => {
    const res = await apiRegisterUser(formData);
    if (res?.data?.token) {
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
  };

  const loginWithGoogle = async (googleData) => {
    const res = await apiGoogleAuth(googleData);
    if (res?.data?.token) {
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
      return res.data.user;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updatedUserData) => {
    setUser(updatedUserData);
  };

  const rawRole = String(user?.role || user?.role_details?.name || '').toLowerCase();
  const isSuperAdmin = rawRole === 'admin' || rawRole === 'super_admin';
  const isHR =
    isSuperAdmin ||
    rawRole === 'hr_admin' ||
    rawRole === 'admin_hr' ||
    rawRole === 'hr_manager' ||
    rawRole === 'hr';
  const isEmployee = !isSuperAdmin && !isHR;
  const userRole = isSuperAdmin ? 'Super Admin' : isHR ? 'HR Manager' : 'Employee';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isSuperAdmin,
        isHR,
        isEmployee,
        userRole,
        loginAsAdmin,
        loginAsEmployee,
        register,
        loginWithGoogle,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
