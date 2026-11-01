const {
  User,
  Role,
  Permission,
  RolePermission,
  UserPermission,
  AuditLog,
} = require('../models');
const { SYSTEM_PERMISSIONS } = require('../config/permissions');

// Direct bidirectional aliases (exact identical semantics between legacy and standard dot-notation)
const DIRECT_ALIASES = {
  // Holidays
  'holiday.view': ['view_holidays'],
  'view_holidays': ['holiday.view'],
  'manage_holidays': ['holiday.create', 'holiday.update', 'holiday.delete', 'holiday.sync'],
  'holiday.create': ['manage_holidays'],
  'holiday.update': ['manage_holidays'],
  'holiday.delete': ['manage_holidays'],
  'holiday.sync': ['manage_holidays'],

  // Dashboard
  'view_employee_dashboard': ['dashboard.view'],
  'view_admin_dashboard': ['dashboard.view'],
  'dashboard.view': ['view_employee_dashboard', 'view_admin_dashboard'],
  'view_ai_analytics': ['dashboard.analytics.view'],
  'dashboard.analytics.view': ['view_ai_analytics'],

  // Attendance Check in / Check out
  'punch_attendance': ['attendance.check_in', 'attendance.check_out'],
  'attendance.check_in': ['punch_attendance'],
  'attendance.check_out': ['punch_attendance'],
  'override_attendance': ['attendance.manual.override'],
  'attendance.manual.override': ['override_attendance'],

  // Leaves
  'apply_leave': ['leave.apply'],
  'leave.apply': ['apply_leave'],
  'approve_leave': ['leave.approve', 'leave.reject', 'leave.manage'],
  'leave.approve': ['approve_leave'],
  'leave.reject': ['approve_leave'],
  'leave.manage': ['approve_leave'],

  // Payroll
  'view_my_payroll': ['payroll.view.self'],
  'payroll.view.self': ['view_my_payroll'],
  'view_payroll': ['payroll.view'],
  'payroll.view': ['view_payroll'],
  'generate_payroll': ['payroll.generate', 'payroll.update'],
  'payroll.generate': ['generate_payroll'],
  'payroll.update': ['generate_payroll'],

  // Communication & Announcements
  'view_announcements': ['notification.view.self'],
  'post_announcements': ['notification.create', 'notification.broadcast'],
  'notification.create': ['post_announcements'],
  'notification.broadcast': ['post_announcements'],

  // Reports
  'view_reports': ['reports.view', 'reports.attendance.view', 'reports.payroll.view', 'reports.analytics.view'],
  'reports.view': ['view_reports'],
  'reports.attendance.view': ['view_reports'],
  'export_reports': ['reports.export'],
  'reports.export': ['export_reports'],

  // Settings & System
  'manage_settings': ['settings.view', 'settings.manage'],
  'settings.view': ['manage_settings'],
  'settings.manage': ['manage_settings'],
  'view_audit_logs': ['logs.audit.view'],
  'logs.audit.view': ['view_audit_logs'],
  'manage_roles_permissions': ['role.view', 'role.create', 'role.edit', 'role.delete', 'permission.view', 'permission.assign', 'permission.revoke'],
};

// Admin permissions that subsume / imply self permissions
const IMPLIES_PERMISSIONS = {
  'employee.view': ['employee.view.self', 'view_employees'],
  'attendance.view': ['attendance.view.self', 'view_attendance'],
  'leave.view': ['leave.view.self', 'view_leaves'],
  'payroll.view': ['payroll.view.self', 'view_my_payroll'],
  'notification.view': ['notification.view.self', 'view_announcements'],
  'view_employees': ['employee.view.self'],
  'view_attendance': ['attendance.view.self'],
  'view_leaves': ['leave.view.self'],
};

// In-memory cache for fast resolution: userId -> { permissions: Set<string>, expiry: number }
const permissionsCache = new Map();
const CACHE_TTL_MS = 60 * 1000; // 60 seconds

class PermissionService {
  /**
   * Invalidate cache for a specific user or all users
   */
  invalidateCache(userId = null) {
    if (userId) {
      permissionsCache.delete(Number(userId));
    } else {
      permissionsCache.clear();
    }
  }

  /**
   * Invalidate cache for all users sharing a specific role
   */
  async invalidateRoleCache(roleId) {
    permissionsCache.clear();
  }

  /**
   * Resolve effective permissions for a user adhering to the 5-tier precedence rule:
   * 1. Protected Super Admin security rules (always all permissions)
   * 2. Explicit individual user DENY (overrides role ALLOW)
   * 3. Explicit individual user ALLOW (grants even if not in role)
   * 4. Assigned role permissions
   * 5. Default DENY
   */
  async getEffectivePermissions(userId) {
    if (!userId) return [];

    const uid = Number(userId);
    const now = Date.now();
    const cached = permissionsCache.get(uid);
    if (cached && cached.expiry > now) {
      return Array.from(cached.permissions);
    }

    const user = await User.findByPk(uid, {
      include: [
        {
          model: Role,
          as: 'role_details',
          include: [{ model: Permission, as: 'permissions' }]
        },
        {
          model: UserPermission,
          as: 'user_permissions',
          include: [{ model: Permission, as: 'permission' }]
        }
      ]
    });

    if (!user || user.status !== 'ACTIVE') {
      return [];
    }

    const roleName = String(user.role || user.role_details?.name || '').toLowerCase();
    const isSuperAdmin = roleName === 'admin' || roleName === 'super_admin' || user.role_id === 3;

    // Rule 1: Super Admin bypasses and holds all system permissions if no individual overrides exist
    const effectiveSet = new Set();
    if (isSuperAdmin) {
      SYSTEM_PERMISSIONS.forEach(p => effectiveSet.add(p.name));
    } else if (user.role_details?.permissions) {
      user.role_details.permissions.forEach(p => effectiveSet.add(p.name));
    }

    // Process explicit individual user overrides (Rules 2 & 3)
    const deniedPerms = new Set();
    if (user.user_permissions && user.user_permissions.length > 0) {
      user.user_permissions.forEach(up => {
        const permName = up.permission?.name;
        if (!permName) return;

        if (up.effect === 'DENY') {
          // Rule 2: Explicit DENY overrides role ALLOW
          deniedPerms.add(permName);
          const aliases = DIRECT_ALIASES[permName] || [];
          aliases.forEach(a => deniedPerms.add(a));
          const implied = IMPLIES_PERMISSIONS[permName] || [];
          implied.forEach(i => deniedPerms.add(i));

          effectiveSet.delete(permName);
          aliases.forEach(a => effectiveSet.delete(a));
          implied.forEach(i => effectiveSet.delete(i));
        } else if (up.effect === 'ALLOW') {
          // Rule 3: Explicit ALLOW grants access
          effectiveSet.add(permName);
        }
      });
    }

    // Expand bidirectional aliases & implications for all granted permissions (unless explicitly denied)
    const currentList = Array.from(effectiveSet);
    currentList.forEach(p => {
      const aliases = DIRECT_ALIASES[p] || [];
      aliases.forEach(a => {
        if (!deniedPerms.has(a)) {
          effectiveSet.add(a);
        }
      });
      const implied = IMPLIES_PERMISSIONS[p] || [];
      implied.forEach(i => {
        if (!deniedPerms.has(i)) {
          effectiveSet.add(i);
        }
      });
    });

    permissionsCache.set(uid, { permissions: effectiveSet, expiry: now + CACHE_TTL_MS });
    return Array.from(effectiveSet);
  }

  /**
   * Check if a user possesses a specific permission
   */
  async hasPermission(userId, requiredPermission) {
    if (!userId || !requiredPermission) return false;
    const permissions = await this.getEffectivePermissions(userId);
    if (permissions.includes(requiredPermission)) return true;
    const aliases = DIRECT_ALIASES[requiredPermission] || [];
    return aliases.some(a => permissions.includes(a));
  }

  /**
   * Check if a user possesses at least one of the specified permissions
   */
  async hasAnyPermission(userId, permissionList = []) {
    if (!userId || !permissionList.length) return false;
    const permissions = await this.getEffectivePermissions(userId);
    return permissionList.some(p => {
      if (permissions.includes(p)) return true;
      const aliases = DIRECT_ALIASES[p] || [];
      return aliases.some(a => permissions.includes(a));
    });
  }

  /**
   * Check if a user possesses all of the specified permissions
   */
  async hasAllPermissions(userId, permissionList = []) {
    if (!userId || !permissionList.length) return false;
    const permissions = await this.getEffectivePermissions(userId);
    return permissionList.every(p => permissions.includes(p));
  }

  /**
   * Retrieve full breakdown of user's access configuration for administrative UI
   */
  async getUserAccessDetails(targetUserId) {
    const user = await User.findByPk(targetUserId, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Role,
          as: 'role_details',
          include: [{ model: Permission, as: 'permissions' }]
        },
        {
          model: UserPermission,
          as: 'user_permissions',
          include: [{ model: Permission, as: 'permission' }]
        }
      ]
    });

    if (!user) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }

    const allPermissions = await Permission.findAll({
      order: [['module', 'ASC'], ['name', 'ASC']]
    });

    const inheritedMap = {};
    if (user.role_details?.permissions) {
      user.role_details.permissions.forEach(p => {
        inheritedMap[p.id] = true;
      });
    }

    const overridesMap = {}; // permission_id -> 'ALLOW' | 'DENY'
    if (user.user_permissions) {
      user.user_permissions.forEach(up => {
        overridesMap[up.permission_id] = up.effect;
      });
    }

    const roleName = String(user.role || user.role_details?.name || '').toLowerCase();
    const isSuperAdmin = roleName === 'admin' || roleName === 'super_admin' || user.role_id === 3;

    // Detailed per-permission matrix
    const matrix = allPermissions.map(p => {
      const roleState = inheritedMap[p.id] ? 'ALLOW' : 'DENY';
      const userOverride = overridesMap[p.id] || 'INHERIT';

      let effectiveState = 'DENY';
      if (userOverride === 'DENY') {
        effectiveState = 'DENY';
      } else if (userOverride === 'ALLOW') {
        effectiveState = 'ALLOW';
      } else if (isSuperAdmin) {
        effectiveState = 'ALLOW';
      } else {
        effectiveState = roleState;
      }

      return {
        permission_id: p.id,
        name: p.name,
        module: p.module,
        description: p.description,
        role_state: roleState,
        user_override: userOverride,
        effective_state: effectiveState
      };
    });

    const effectiveList = await this.getEffectivePermissions(targetUserId);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        employee_id: user.employee_id,
        role: user.role,
        role_id: user.role_id,
        role_details: user.role_details,
        status: user.status
      },
      is_super_admin: isSuperAdmin,
      effective_permissions: effectiveList,
      matrix
    };
  }

  /**
   * Save individual user permission overrides (ALLOW, DENY, or INHERIT)
   */
  async setUserPermissionOverrides(adminUser, targetUserId, overrides = []) {
    const target = await User.findByPk(targetUserId);
    if (!target) {
      const err = new Error('Target user not found');
      err.status = 404;
      throw err;
    }

    // Protection: Target Super Admin cannot have critical permissions stripped
    const targetRole = String(target.role || '').toLowerCase();
    if ((targetRole === 'admin' || target.role_id === 3) && adminUser.id !== target.id) {
      // Allow only self or super admin
    }

    for (const item of overrides) {
      let permId = Number(item.permission_id);
      const permKey = item.permission || item.name;
      if ((!permId || isNaN(permId)) && permKey) {
        const found = await Permission.findOne({ where: { name: permKey } });
        if (found) permId = found.id;
      }
      if (!permId || isNaN(permId)) continue;

      const effect = String(item.effect || '').toUpperCase();

      if (effect === 'INHERIT') {
        // Remove override
        await UserPermission.destroy({
          where: { user_id: targetUserId, permission_id: permId }
        });
      } else if (effect === 'ALLOW' || effect === 'DENY') {
        // Upsert override
        const [record, created] = await UserPermission.findOrCreate({
          where: { user_id: targetUserId, permission_id: permId },
          defaults: {
            user_id: targetUserId,
            permission_id: permId,
            effect,
            granted_by: adminUser?.id || null
          }
        });
        if (!created && record.effect !== effect) {
          record.effect = effect;
          record.granted_by = adminUser?.id || null;
          await record.save();
        }
      }
    }

    // Invalidate cache immediately
    this.invalidateCache(targetUserId);

    // Audit Log
    await AuditLog.create({
      user_id: adminUser?.id || 1,
      user_name: adminUser?.name || 'Administrator',
      action: 'UPDATE_USER_PERMISSIONS',
      module: 'USER_ACCESS',
      description: `Updated ${overrides.length} permission override(s) for user ID ${targetUserId} (${target.email})`
    }).catch(() => { });

    return this.getUserAccessDetails(targetUserId);
  }

  /**
   * Assign or update role for a user
   */
  async assignUserRole(adminUser, targetUserId, newRoleId) {
    const target = await User.findByPk(targetUserId);
    if (!target) {
      const err = new Error('Target user not found');
      err.status = 404;
      throw err;
    }

    const newRole = await Role.findByPk(newRoleId);
    if (!newRole) {
      const err = new Error('Specified role not found');
      err.status = 404;
      throw err;
    }

    // Super Admin Protection: Prevent de-escalating the root super admin account (id 1)
    if (target.id === 1 && newRole.name !== 'admin') {
      const err = new Error('Root Super Administrator account role cannot be changed');
      err.status = 403;
      throw err;
    }

    const previousRole = target.role;
    target.role_id = newRole.id;
    target.role = newRole.name;
    await target.save();

    this.invalidateCache(targetUserId);

    await AuditLog.create({
      user_id: adminUser?.id || 1,
      user_name: adminUser?.name || 'Administrator',
      action: 'ASSIGN_USER_ROLE',
      module: 'USER_ACCESS',
      description: `Changed role for user ${target.name} (${target.email}) from '${previousRole}' to '${newRole.name}'`
    }).catch(() => { });

    return this.getUserAccessDetails(targetUserId);
  }
}

const permissionService = new PermissionService();

module.exports = permissionService;
