import React, { createContext, useState, useEffect } from 'react';
import {
  adminLogin as apiAdminLogin,
  employeeLogin as apiEmployeeLogin,
  registerUser as apiRegisterUser,
  googleAuth as apiGoogleAuth,
  getMe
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

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        loginAsAdmin,
        loginAsEmployee,
        register,
        loginWithGoogle,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
