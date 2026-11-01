import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

import Login from '../pages/Auth/Login';
import Register from '../pages/Auth/Register';

// Layouts
import AdminLayout from '../layouts/AdminLayout';
import EmployeeLayout from '../layouts/EmployeeLayout';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import AdminEmployees from '../pages/admin/Employees';
import AdminAttendance from '../pages/admin/Attendance';
import AdminLeaves from '../pages/admin/Leaves';
import AdminDepartments from '../pages/admin/Departments';
import AdminDesignations from '../pages/admin/Designations';
import AdminBranches from '../pages/admin/Branches';
import AdminShifts from '../pages/admin/Shifts';
import AdminHolidays from '../pages/admin/Holidays';
import AdminPayroll from '../pages/admin/Payroll';
import AdminReports from '../pages/admin/Reports';
import AdminAIAnalytics from '../pages/admin/AIAnalytics';
import AdminNotifications from '../pages/admin/Notifications';
import AdminSettings from '../pages/admin/Settings';
import AdminAuditLogs from '../pages/admin/AuditLogs';
import AdminRolesPermissions from '../pages/admin/RolesPermissions';

// Common Pages
import CommonProfile from '../pages/common/Profile';

// Employee Pages
import EmployeeDashboard from '../pages/employee/Dashboard';
import EmployeeAttendance from '../pages/employee/Attendance';
import EmployeeLeaves from '../pages/employee/Leaves';
import EmployeeHolidays from '../pages/employee/Holidays';
import EmployeeNotifications from '../pages/employee/Notifications';
import EmployeePayroll from '../pages/employee/MyPayroll';

const ProtectedRoute = ({ children, allowedRole, superAdminOnly = false }) => {
  const { user, token, loading, isSuperAdmin, isHR, isEmployee } = useContext(AuthContext);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          height: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '800',
          color: '#2563eb',
        }}
      >
        Loading Smart HRM...
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (superAdminOnly && !isSuperAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (allowedRole === 'ADMIN_HR' && !isHR && !isSuperAdmin) {
    return <Navigate to="/employee/dashboard" replace />;
  }

  if (allowedRole === 'EMPLOYEE' && !isEmployee && !isHR && !isSuperAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

const AdminOnlyRoute = ({ children }) => {
  const { isSuperAdmin, loading } = useContext(AuthContext);
  if (loading) return null;
  if (!isSuperAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Admin & HR Protected Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="ADMIN_HR">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="employees" element={<AdminEmployees />} />
        <Route path="attendance" element={<AdminAttendance />} />
        <Route path="leaves" element={<AdminLeaves />} />
        <Route path="departments" element={<AdminDepartments />} />
        <Route path="designations" element={<AdminDesignations />} />
        <Route path="branches" element={<AdminBranches />} />
        <Route path="shifts" element={<AdminShifts />} />
        <Route path="holidays" element={<AdminHolidays />} />
        <Route path="payroll" element={<AdminPayroll />} />
        <Route path="performance" element={<AdminAIAnalytics />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="profile" element={<CommonProfile />} />

        {/* Super Admin Only Routes */}
        <Route
          path="settings"
          element={
            <AdminOnlyRoute>
              <AdminSettings />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="users"
          element={
            <AdminOnlyRoute>
              <AdminRolesPermissions />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="roles-permissions"
          element={
            <AdminOnlyRoute>
              <AdminRolesPermissions />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="roles"
          element={
            <AdminOnlyRoute>
              <AdminRolesPermissions />
            </AdminOnlyRoute>
          }
        />
        <Route
          path="logs"
          element={
            <AdminOnlyRoute>
              <AdminAuditLogs />
            </AdminOnlyRoute>
          }
        />
      </Route>

      {/* Employee Protected Routes */}
      <Route
        path="/employee"
        element={
          <ProtectedRoute allowedRole="EMPLOYEE">
            <EmployeeLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/employee/dashboard" replace />} />
        <Route path="dashboard" element={<EmployeeDashboard />} />
        <Route path="attendance" element={<EmployeeAttendance />} />
        <Route path="leaves" element={<EmployeeLeaves />} />
        <Route path="holidays" element={<EmployeeHolidays />} />
        <Route path="notifications" element={<EmployeeNotifications />} />
        <Route path="payroll" element={<EmployeePayroll />} />
        <Route path="profile" element={<CommonProfile />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
