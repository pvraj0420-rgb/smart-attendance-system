import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

/**
 * PermissionGuard
 * Conditionally renders children if authenticated user has required permission(s).
 */
const PermissionGuard = ({ permission, any = [], all = [], children, fallback = null }) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, isSuperAdmin } = useContext(AuthContext);

  if (isSuperAdmin) {
    return <>{children}</>;
  }

  if (permission && !hasPermission(permission)) {
    return fallback;
  }

  if (any.length > 0 && !hasAnyPermission(any)) {
    return fallback;
  }

  if (all.length > 0 && !hasAllPermissions(all)) {
    return fallback;
  }

  return <>{children}</>;
};

export default PermissionGuard;
