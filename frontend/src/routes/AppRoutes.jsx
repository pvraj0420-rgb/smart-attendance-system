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
import AccessDenied from '../pages/common/AccessDenied';
import PrivacyPolicy from '../pages/common/PrivacyPolicy';
import Terms from '../pages/common/Terms';
import Support from '../pages/common/Support';
import TermsPrivacyPolicy from '../pages/common/TermsPrivacyPolicy';

// Employee Pages
import EmployeeDashboard from '../pages/employee/Dashboard';
import EmployeeAttendance from '../pages/employee/Attendance';
import EmployeeLeaves from '../pages/employee/Leaves';
import EmployeeHolidays from '../pages/employee/Holidays';
import EmployeeNotifications from '../pages/employee/Notifications';
import EmployeePayroll from '../pages/employee/MyPayroll';

const ProtectedRoute = ({ children, allowedRole, superAdminOnly = false }) => {
  const { user, token, loading, isSuperAdmin, isHR, isEmployee, hasAnyPermission } = useContext(AuthContext);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          height: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: '800',
          color: '#00B8B0',
          background: '#061B2C'
        }}
      >
        Loading Smart Attendance RBAC...
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (superAdminOnly && !isSuperAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // Allow custom administrative roles if they hold management permissions
  const hasAdminCapability = isSuperAdmin || isHR || hasAnyPermission([
    'dashboard.view',
    'employee.view',
    'attendance.view',
    'leave.view',
    'payroll.view',
    'reports.view',
    'role.view',
    'user.view',
    'settings.view'
  ]);

  if (allowedRole === 'ADMIN_HR' && !hasAdminCapability) {
    return <Navigate to="/employee/dashboard" replace />;
  }

  if (allowedRole === 'EMPLOYEE' && !isEmployee && !isHR && !isSuperAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

/**
 * Granular Permission-Based Route Guard
 */
const PermissionRoute = ({ permission, any = [], children }) => {
  const { hasPermission, hasAnyPermission, isSuperAdmin, loading, token } = useContext(AuthContext);

  if (loading) return null;
  if (!token) return <Navigate to="/login" replace />;
  if (isSuperAdmin) return children;

  if (permission && !hasPermission(permission)) {
    return <AccessDenied requiredPermission={permission} />;
  }

  if (any.length > 0 && !hasAnyPermission(any)) {
    return <AccessDenied requiredPermission={any.join(' / ')} />;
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
      {/* Public Auth & Legal Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/privacy" element={<TermsPrivacyPolicy initialTab="privacy" />} />
      <Route path="/terms" element={<TermsPrivacyPolicy initialTab="terms" />} />
      <Route path="/terms-privacy" element={<TermsPrivacyPolicy />} />
      <Route path="/support" element={<Support />} />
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
        
        {/* Dynamic Permission Protected Pages */}
        <Route
          path="dashboard"
          element={
            <PermissionRoute permission="dashboard.view">
              <AdminDashboard />
            </PermissionRoute>
          }
        />
        <Route
          path="employees"
          element={
            <PermissionRoute permission="employee.view">
              <AdminEmployees />
            </PermissionRoute>
          }
        />
        <Route
          path="attendance"
          element={
            <PermissionRoute permission="attendance.view">
              <AdminAttendance />
            </PermissionRoute>
          }
        />
        <Route
          path="leaves"
          element={
            <PermissionRoute permission="leave.view">
              <AdminLeaves />
            </PermissionRoute>
          }
        />
        <Route
          path="departments"
          element={
            <PermissionRoute permission="employee.view">
              <AdminDepartments />
            </PermissionRoute>
          }
        />
        <Route
          path="designations"
          element={
            <PermissionRoute permission="employee.view">
              <AdminDesignations />
            </PermissionRoute>
          }
        />
        <Route
          path="branches"
          element={
            <PermissionRoute permission="employee.view">
              <AdminBranches />
            </PermissionRoute>
          }
        />
        <Route
          path="shifts"
          element={
            <PermissionRoute permission="attendance.view">
              <AdminShifts />
            </PermissionRoute>
          }
        />
        <Route
          path="holidays"
          element={
            <PermissionRoute permission="holiday.view">
              <AdminHolidays />
            </PermissionRoute>
          }
        />
        <Route
          path="payroll"
          element={
            <PermissionRoute permission="payroll.view">
              <AdminPayroll />
            </PermissionRoute>
          }
        />
        <Route
          path="performance"
          element={
            <PermissionRoute permission="dashboard.analytics.view">
              <AdminAIAnalytics />
            </PermissionRoute>
          }
        />
        <Route
          path="reports"
          element={
            <PermissionRoute any={['reports.view', 'reports.attendance.view']}>
              <AdminReports />
            </PermissionRoute>
          }
        />
        <Route
          path="notifications"
          element={
            <PermissionRoute permission="notification.view">
              <AdminNotifications />
            </PermissionRoute>
          }
        />
        <Route path="profile" element={<CommonProfile />} />

        {/* Roles, User Access, and Master Configurations */}
        <Route
          path="settings"
          element={
            <PermissionRoute any={['settings.view', 'settings.manage']}>
              <AdminSettings />
            </PermissionRoute>
          }
        />
        <Route
          path="users"
          element={
            <PermissionRoute any={['user.view', 'user.manage', 'role.view']}>
              <AdminRolesPermissions defaultTab="users" />
            </PermissionRoute>
          }
        />
        <Route
          path="roles-permissions"
          element={
            <PermissionRoute any={['role.view', 'permission.assign', 'user.manage']}>
              <AdminRolesPermissions defaultTab="roles" />
            </PermissionRoute>
          }
        />
        <Route
          path="roles"
          element={
            <PermissionRoute any={['role.view', 'permission.assign']}>
              <AdminRolesPermissions defaultTab="roles" />
            </PermissionRoute>
          }
        />
        <Route
          path="logs"
          element={
            <PermissionRoute permission="logs.audit.view">
              <AdminAuditLogs />
            </PermissionRoute>
          }
        />

        {/* Legal & Support Pages */}
        <Route path="privacy" element={<PrivacyPolicy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="support" element={<Support />} />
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
        <Route
          path="attendance"
          element={
            <PermissionRoute any={['attendance.view.self', 'attendance.view', 'view_attendance']}>
              <EmployeeAttendance />
            </PermissionRoute>
          }
        />
        <Route
          path="leaves"
          element={
            <PermissionRoute any={['leave.view.self', 'leave.view', 'view_leaves']}>
              <EmployeeLeaves />
            </PermissionRoute>
          }
        />
        <Route
          path="holidays"
          element={
            <PermissionRoute any={['holiday.view', 'view_holidays']}>
              <EmployeeHolidays />
            </PermissionRoute>
          }
        />
        <Route
          path="notifications"
          element={
            <PermissionRoute any={['notification.view.self', 'notification.view', 'view_announcements']}>
              <EmployeeNotifications />
            </PermissionRoute>
          }
        />
        <Route
          path="payroll"
          element={
            <PermissionRoute any={['payroll.view.self', 'payroll.view', 'view_my_payroll', 'view_payroll']}>
              <EmployeePayroll />
            </PermissionRoute>
          }
        />
        <Route path="profile" element={<CommonProfile />} />

        {/* Legal & Support Pages */}
        <Route path="privacy" element={<PrivacyPolicy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="support" element={<Support />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
