import React, { createContext, useState, useEffect, useCallback } from 'react';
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
  const [permissions, setPermissions] = useState([]);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  const applyUserData = useCallback((userData) => {
    if (!userData) return;
    setUser(userData);
    const perms = userData.permissions || userData.effective_permissions || [];
    setPermissions(perms);
  }, []);

  const refreshPermissions = useCallback(async () => {
    if (!token) return;
    try {
      const res = await getMe();
      if (res?.data?.user) {
        applyUserData(res.data.user);
      }
    } catch (err) {
      console.warn('Failed to refresh user permissions:', err.message);
    }
  }, [token, applyUserData]);

  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await getMe();
          if (res?.data?.user) {
            applyUserData(res.data.user);
          }
        } catch (err) {
          logout();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, [token, applyUserData]);

  const loginAsAdmin = async (email, password) => {
    const res = await apiAdminLogin(email, password);
    if (res?.data?.token) {
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      applyUserData(res.data.user);
      return res.data.user;
    }
  };

  const loginAsEmployee = async (email, password) => {
    const res = await apiEmployeeLogin(email, password);
    if (res?.data?.token) {
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      applyUserData(res.data.user);
      return res.data.user;
    }
  };

  const register = async (formData) => {
    const res = await apiRegisterUser(formData);
    if (res?.data?.token) {
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      applyUserData(res.data.user);
      return res.data.user;
    }
  };

  const loginWithGoogle = async (googleData) => {
    const res = await apiGoogleAuth(googleData);
    if (res?.data?.token) {
      localStorage.setItem('token', res.data.token);
      setToken(res.data.token);
      applyUserData(res.data.user);
      return res.data.user;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setPermissions([]);
  };

  const updateUser = (updatedUserData) => {
    applyUserData(updatedUserData);
  };

  const rawRole = String(user?.role || user?.role_details?.name || '').toLowerCase();
  const isSuperAdmin = rawRole === 'admin' || rawRole === 'super_admin' || user?.role_id === 3;
  const isHR =
    isSuperAdmin ||
    rawRole === 'hr_admin' ||
    rawRole === 'admin_hr' ||
    rawRole === 'hr_manager' ||
    rawRole === 'hr' ||
    user?.role_id === 1;
  const isEmployee = !isSuperAdmin && !isHR;
  const userRole = isSuperAdmin ? 'Super Admin' : isHR ? 'HR Manager' : (user?.role_details?.name || 'Employee');

  // Live session synchronization:
  // When window gains focus or storage changes (e.g. admin updated permissions in another tab), refresh permissions
  useEffect(() => {
    if (!token) return;
    const handleFocus = () => {
      refreshPermissions();
    };
    const handleStorage = (e) => {
      if (e.key === 'token' || e.key === 'permissions_updated') {
        refreshPermissions();
      }
    };
    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorage);
    };
  }, [token, refreshPermissions]);

  // Client-side permission aliases dictionary
  const PERMISSION_ALIASES = {
    'holiday.view': ['view_holidays'],
    'view_holidays': ['holiday.view'],
    'dashboard.view': ['view_employee_dashboard', 'view_admin_dashboard'],
    'view_employee_dashboard': ['dashboard.view'],
    'view_admin_dashboard': ['dashboard.view'],
    'attendance.view.self': ['attendance.view', 'view_attendance', 'punch_attendance'],
    'attendance.view': ['view_attendance'],
    'view_attendance': ['attendance.view', 'attendance.view.self'],
    'leave.view.self': ['leave.view', 'view_leaves', 'apply_leave'],
    'leave.view': ['view_leaves'],
    'view_leaves': ['leave.view', 'leave.view.self'],
    'payroll.view.self': ['payroll.view', 'view_my_payroll', 'view_payroll'],
    'payroll.view': ['view_payroll'],
    'view_payroll': ['payroll.view', 'payroll.view.self'],
    'view_my_payroll': ['payroll.view.self', 'payroll.view'],
    'notification.view.self': ['notification.view', 'view_announcements'],
    'notification.view': ['view_announcements'],
    'view_announcements': ['notification.view.self', 'notification.view'],
  };

  /**
   * Check if the authenticated user has a specific permission
   */
  const hasPermission = useCallback((permissionKey) => {
    if (!permissionKey) return true;
    if (isSuperAdmin) return true;
    if (permissions.includes(permissionKey)) return true;
    const aliases = PERMISSION_ALIASES[permissionKey] || [];
    return aliases.some(a => permissions.includes(a));
  }, [isSuperAdmin, permissions]);

  /**
   * Check if the authenticated user has at least one of the specified permissions
   */
  const hasAnyPermission = useCallback((permissionList = []) => {
    if (!permissionList || permissionList.length === 0) return true;
    if (isSuperAdmin) return true;
    return permissionList.some(p => hasPermission(p));
  }, [isSuperAdmin, hasPermission]);

  /**
   * Check if the authenticated user has all of the specified permissions
   */
  const hasAllPermissions = useCallback((permissionList = []) => {
    if (!permissionList || permissionList.length === 0) return true;
    if (isSuperAdmin) return true;
    return permissionList.every(p => hasPermission(p));
  }, [isSuperAdmin, hasPermission]);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        permissions,
        isSuperAdmin,
        isHR,
        isEmployee,
        userRole,
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
        refreshPermissions,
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

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
