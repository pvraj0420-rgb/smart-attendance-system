const bcrypt = require('bcryptjs');
const { Role, Permission, RolePermission, User, Employee, AuditLog, UserPermission, Notification, LoginLog, AttendanceCorrection, Leave, LegalPage, SupportTicket } = require('../../models');
const permissionService = require('../../services/permissionService');
const {
  successResponse,
  errorResponse,
  generateNextEmployeeCode,
  generateNextRFIDCardNumber
} = require('../../utils/response');

/**
 * Get all roles with their assigned permissions and user counts
 */
const getAllRoles = async (req, res, next) => {
  try {
    const roles = await Role.findAll({
      order: [['id', 'ASC']]
    });

    const userCounts = await User.findAll({
      attributes: ['role_id'],
      raw: true
    });

    const countsMap = {};
    userCounts.forEach(u => {
      countsMap[u.role_id] = (countsMap[u.role_id] || 0) + 1;
    });

    const rolePermissions = await RolePermission.findAll({
      raw: true
    });

    const permissionsMap = {};
    rolePermissions.forEach(rp => {
      if (!permissionsMap[rp.role_id]) {
        permissionsMap[rp.role_id] = [];
      }
      permissionsMap[rp.role_id].push(rp.permission_id);
    });

    const formatted = roles.map(r => ({
      id: r.id,
      name: r.name,
      description: r.description,
      status: r.status,
      user_count: countsMap[r.id] || 0,
      permission_ids: permissionsMap[r.id] || [],
      is_system_role: r.name === 'admin' || r.name === 'hr_admin' || r.name === 'employee' || r.id <= 3
    }));

    return successResponse(res, 'Roles retrieved successfully', formatted);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all available permissions grouped by module
 */
const getAllPermissions = async (req, res, next) => {
  try {
    const permissions = await Permission.findAll({
      order: [['module', 'ASC'], ['id', 'ASC']]
    });

    const grouped = {};
    permissions.forEach(p => {
      const mod = p.module || 'General';
      if (!grouped[mod]) {
        grouped[mod] = [];
      }
      grouped[mod].push({
        id: p.id,
        name: p.name,
        module: p.module,
        description: p.description
      });
    });

    return successResponse(res, 'Permissions retrieved successfully', {
      all: permissions,
      grouped
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get permissions for a specific role
 */
const getRolePermissions = async (req, res, next) => {
  try {
    const { id } = req.params;
    const role = await Role.findByPk(id);
    if (!role) {
      return errorResponse(res, 'Role not found', 404);
    }

    const assigned = await RolePermission.findAll({
      where: { role_id: id },
      raw: true
    });

    const permissionIds = assigned.map(a => a.permission_id);

    return successResponse(res, 'Role permissions retrieved', {
      role_id: parseInt(id, 10),
      permission_ids: permissionIds
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update active permissions for a specific role (Super Admin Only)
 */
const updateRolePermissions = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { permission_ids } = req.body;

    const role = await Role.findByPk(id);
    if (!role) {
      return errorResponse(res, 'Role not found', 404);
    }

    if (!Array.isArray(permission_ids)) {
      return errorResponse(res, 'permission_ids must be an array of IDs', 400);
    }

    // Delete existing permissions for this role
    await RolePermission.destroy({
      where: { role_id: id }
    });

    // Bulk insert new permissions
    if (permission_ids.length > 0) {
      const recordsToInsert = permission_ids.map(pId => ({
        role_id: parseInt(id, 10),
        permission_id: parseInt(pId, 10)
      }));
      await RolePermission.bulkCreate(recordsToInsert);
    }

    // Audit Log entry
    await AuditLog.create({
      user_id: req.user?.id || 1,
      user_name: req.user?.name || 'Super Administrator',
      action: 'UPDATE_ROLE_PERMISSIONS',
      module: 'ROLES_PERMISSIONS',
      description: `Updated access permissions for role '${role.name}' (${permission_ids.length} permissions granted)`,
      ip_address: req.ip || '127.0.0.1'
    }).catch(() => { });

    // Invalidate role permissions cache immediately
    await permissionService.invalidateRoleCache(id);

    return successResponse(res, `Permissions for role '${role.name}' successfully updated`, {
      role_id: parseInt(id, 10),
      permission_ids: permission_ids.map(Number)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new custom role
 */
const createRole = async (req, res, next) => {
  try {
    const { name, description, permission_ids = [], permissions = [] } = req.body;
    if (!name) {
      return errorResponse(res, 'Role name is required', 400);
    }

    const cleanName = name.trim().toLowerCase().replace(/\s+/g, '_');
    const existing = await Role.findOne({ where: { name: cleanName } });
    if (existing) {
      return errorResponse(res, 'A role with this name already exists', 400);
    }

    const newRole = await Role.create({
      name: cleanName,
      description: description || `Custom ${name} Role`,
      status: 'ACTIVE'
    });

    let finalPermIds = Array.isArray(permission_ids) ? [...permission_ids] : [];
    if (Array.isArray(permissions) && permissions.length > 0) {
      const permsFound = await Permission.findAll({ where: { name: permissions } });
      finalPermIds.push(...permsFound.map(p => p.id));
    }
    finalPermIds = [...new Set(finalPermIds.map(Number).filter(id => !isNaN(id) && id > 0))];

    if (finalPermIds.length > 0) {
      const records = finalPermIds.map(pId => ({
        role_id: newRole.id,
        permission_id: pId
      }));
      await RolePermission.bulkCreate(records);
    }

    await AuditLog.create({
      user_id: req.user?.id || 1,
      user_name: req.user?.name || 'Super Administrator',
      action: 'CREATE_ROLE',
      module: 'ROLES_PERMISSIONS',
      description: `Created new custom role: ${cleanName}`,
      ip_address: req.ip || '127.0.0.1'
    }).catch(() => { });

    return successResponse(res, 'Role created successfully', newRole, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Update role metadata
 */
const updateRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { description, status } = req.body;

    const role = await Role.findByPk(id);
    if (!role) {
      return errorResponse(res, 'Role not found', 404);
    }

    if (description !== undefined) role.description = description;
    if (status !== undefined) role.status = status;
    await role.save();

    return successResponse(res, 'Role updated successfully', role);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a custom role (Protect system roles)
 */
const deleteRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const role = await Role.findByPk(id);
    if (!role) {
      return errorResponse(res, 'Role not found', 404);
    }

    if (role.name === 'admin' || role.name === 'hr_admin' || role.name === 'employee' || role.id <= 3) {
      return errorResponse(res, 'System default roles (Super Admin, HR, Employee) cannot be deleted', 400);
    }

    // Check if any users are assigned
    const assignedUsers = await User.count({ where: { role_id: id } });
    if (assignedUsers > 0) {
      // Safely reassign assigned users to default Employee role (id: 2)
      const defaultRole = (await Role.findOne({ where: { name: 'employee' } })) || { id: 2 };
      await User.update(
        { role_id: defaultRole.id, role: 'employee' },
        { where: { role_id: id } }
      );
    }

    await RolePermission.destroy({ where: { role_id: id } });
    await role.destroy();

    await AuditLog.create({
      user_id: req.user?.id || 1,
      user_name: req.user?.name || 'Super Administrator',
      action: 'DELETE_ROLE',
      module: 'ROLES_PERMISSIONS',
      description: `Deleted custom role: ${role.name}${assignedUsers > 0 ? ` (${assignedUsers} user(s) reassigned to Employee)` : ''}`,
      ip_address: req.ip || '127.0.0.1'
    }).catch(() => { });

    return successResponse(
      res,
      `Role '${role.name}' deleted successfully${assignedUsers > 0 ? ` (${assignedUsers} assigned user(s) reassigned to Employee role)` : ''}.`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get all users for User Access Management
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'employee_id', 'role', 'role_id', 'status', 'last_login'],
      include: [
        { model: Role, as: 'role_details', attributes: ['id', 'name', 'description'] }
      ],
      order: [['id', 'ASC']]
    });
    return successResponse(res, 'Users retrieved successfully', users);
  } catch (error) {
    next(error);
  }
};

/**
 * Get user access configuration breakdown (Role permissions + User overrides + Effective)
 */
const getUserAccessDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const details = await permissionService.getUserAccessDetails(id);
    return successResponse(res, 'User access configuration retrieved', details);
  } catch (error) {
    if (error.status) return errorResponse(res, error.message, error.status);
    next(error);
  }
};

/**
 * Assign role to an individual user
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role_id } = req.body;
    if (!role_id) return errorResponse(res, 'Role ID is required', 400);

    const result = await permissionService.assignUserRole(req.user, id, role_id);
    return successResponse(res, 'User role successfully updated', result);
  } catch (error) {
    if (error.status) return errorResponse(res, error.message, error.status);
    next(error);
  }
};

/**
 * Save individual user permission overrides (ALLOW, DENY, or INHERIT)
 */
const updateUserPermissions = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { overrides } = req.body; // array of { permission_id, effect }
    if (!Array.isArray(overrides)) {
      return errorResponse(res, 'Overrides must be an array of { permission_id, effect }', 400);
    }

    const result = await permissionService.setUserPermissionOverrides(req.user, id, overrides);
    return successResponse(res, 'User permission overrides saved successfully', result);
  } catch (error) {
    if (error.status) return errorResponse(res, error.message, error.status);
    next(error);
  }
};

/**
 * Update user account status (ACTIVE, INACTIVE)
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!status) return errorResponse(res, 'Status is required (ACTIVE or INACTIVE)', 400);

    const cleanStatus = String(status).trim().toUpperCase();
    if (!['ACTIVE', 'INACTIVE'].includes(cleanStatus)) {
      return errorResponse(res, 'Status must be either ACTIVE or INACTIVE', 400);
    }

    const targetUser = await User.findByPk(id);
    if (!targetUser) return errorResponse(res, 'User not found', 404);

    // Root Super Admin protection: Cannot deactivate the root super admin
    if (targetUser.id === 1 && cleanStatus !== 'ACTIVE') {
      return errorResponse(res, 'Root Super Administrator account cannot be deactivated', 400);
    }

    targetUser.status = cleanStatus;
    await targetUser.save();

    // If user is linked to an Employee record, keep them in sync
    if (targetUser.employee_id) {
      const { Employee } = require('../../models');
      await Employee.update({ status: cleanStatus }, { where: { id: targetUser.employee_id } }).catch(() => { });
    }

    // Invalidate permission cache immediately so deactivated users lose access in real-time
    await permissionService.invalidateCache(id);

    // Audit Log
    await AuditLog.create({
      user_id: req.user?.id || 1,
      user_name: req.user?.name || 'Administrator',
      action: 'UPDATE_USER_STATUS',
      module: 'USER_ACCESS',
      description: `Updated account status for user '${targetUser.email}' (ID: ${targetUser.id}) to ${cleanStatus}`,
      ip_address: req.ip || '127.0.0.1'
    }).catch(() => { });

    return successResponse(res, `User status successfully updated to ${cleanStatus}`, {
      id: targetUser.id,
      email: targetUser.email,
      status: targetUser.status
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a user account (Protects Root Super Admin)
 */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const targetUser = await User.findByPk(id);
    if (!targetUser) return errorResponse(res, 'User not found', 404);

    if (parseInt(id, 10) === 1 || targetUser.id === 1) {
      return errorResponse(res, 'Root Super Administrator account cannot be deleted', 400);
    }

    // Clean up foreign key references across system tables before deletion to prevent constraint errors
    if (AuditLog) {
      await AuditLog.update({ user_id: null }, { where: { user_id: id } }).catch(() => {});
    }
    if (AttendanceCorrection) {
      await AttendanceCorrection.update({ reviewed_by: null }, { where: { reviewed_by: id } }).catch(() => {});
    }
    if (Leave) {
      await Leave.update({ approved_by: null }, { where: { approved_by: id } }).catch(() => {});
    }
    if (LegalPage) {
      await LegalPage.update({ updated_by: null }, { where: { updated_by: id } }).catch(() => {});
    }
    if (SupportTicket) {
      await SupportTicket.update({ user_id: null }, { where: { user_id: id } }).catch(() => {});
    }

    // Clean up individual permission overrides
    if (UserPermission) {
      await UserPermission.destroy({ where: { user_id: id } }).catch(() => {});
    }

    // Clean up notifications & login logs
    if (Notification) {
      await Notification.destroy({ where: { user_id: id } }).catch(() => {});
    }
    if (LoginLog) {
      await LoginLog.destroy({ where: { user_id: id } }).catch(() => {});
    }

    // Invalidate permission cache
    await permissionService.invalidateCache(id);

    const userEmail = targetUser.email;
    const userName = targetUser.name;

    await targetUser.destroy();

    // Audit Log
    await AuditLog.create({
      user_id: req.user?.id || 1,
      user_name: req.user?.name || 'Administrator',
      action: 'DELETE_USER',
      module: 'USER_ACCESS',
      description: `Permanently deleted user account '${userEmail}' (${userName}, ID: ${id})`,
      ip_address: req.ip || '127.0.0.1'
    }).catch(() => {});

    return successResponse(res, `User account '${userEmail}' permanently removed.`);
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new user account (Admin, HR, or Employee) by an authorized Admin
 * Endpoint: POST /api/admin/users
 */
const createUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      role_id,
      role,
      employee_id,
      phone,
      department_id,
      designation_id,
      branch_id,
      shift_id
    } = req.body;

    if (!name || !email || !password) {
      return errorResponse(res, 'Name, email, and password are required', 400);
    }

    if (String(password).length < 6) {
      return errorResponse(res, 'Password must be at least 6 characters long', 400);
    }

    const cleanEmail = email.trim().toLowerCase();

    // Prevent duplicate email addresses
    const existing = await User.findOne({ where: { email: cleanEmail } });
    if (existing) {
      return errorResponse(res, 'A user account with this email address already exists.', 409);
    }

    // Determine target role
    let targetRole = null;
    if (role_id) {
      targetRole = await Role.findByPk(role_id);
    } else if (role) {
      targetRole = await Role.findOne({ where: { name: role } });
    }

    if (!targetRole) {
      targetRole = (await Role.findOne({ where: { name: 'employee' } })) || { id: 2, name: 'employee' };
    }

    // Role-based restrictions: Only Super Admins / Admins can create Admin accounts; HR cannot create Admin/HR accounts
    const requesterRoleId = req.user?.role_id;
    const requesterRole = String(req.user?.role || '').toLowerCase();
    const isSuperAdmin = requesterRoleId === 3 || requesterRole === 'admin' || requesterRole === 'super_admin';
    const isHR = requesterRoleId === 1 || requesterRole === 'hr_admin';

    if (targetRole.name === 'admin' && !isSuperAdmin) {
      return errorResponse(res, 'Forbidden: Only Super Administrators can create Admin accounts.', 403);
    }

    if ((targetRole.name === 'hr_admin' || targetRole.name === 'admin') && isHR) {
      return errorResponse(res, 'Forbidden: HR personnel cannot create Admin or HR accounts.', 403);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();

    // Check or link Employee record
    let linkedEmployeeId = employee_id ? parseInt(employee_id, 10) : null;
    if (!linkedEmployeeId) {
      const parts = name.trim().split(' ');
      const fName = parts[0] || 'User';
      const lName = parts.slice(1).join(' ') || 'Account';
      const employeeCode = await generateNextEmployeeCode();
      const attendancePin = Math.floor(1000 + Math.random() * 9000).toString();
      const rfidCardNumber = generateNextRFIDCardNumber();

      const newEmp = await Employee.create({
        employee_code: employeeCode,
        first_name: fName,
        last_name: lName,
        email: cleanEmail,
        phone: phone || '+1 555 010 0000',
        department_id: department_id || null,
        designation_id: designation_id || null,
        branch_id: branch_id || null,
        shift_id: shift_id || null,
        salary: targetRole.name === 'admin' ? 120000.00 : (targetRole.name === 'hr_admin' ? 90000.00 : 75000.00),
        joining_date: now.toISOString().split('T')[0],
        rfid_card_number: rfidCardNumber,
        attendance_pin: attendancePin,
        status: 'ACTIVE',
        photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=00B8B0&color=fff`
      });
      linkedEmployeeId = newEmp.id;
    }

    const newUser = await User.create({
      employee_id: linkedEmployeeId,
      role_id: targetRole.id,
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: targetRole.name,
      status: 'ACTIVE',
      last_login: null
    });

    // Audit Log
    await AuditLog.create({
      user_id: req.user?.id || 1,
      user_name: req.user?.name || 'Administrator',
      action: 'CREATE_USER',
      module: 'USER_ACCESS',
      description: `Created new ${targetRole.name} user account '${cleanEmail}' (${name})`,
      ip_address: req.ip || '127.0.0.1'
    }).catch(() => {});

    return successResponse(
      res,
      `New ${targetRole.name} account created successfully`,
      {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        role_id: newUser.role_id,
        status: newUser.status,
        employee_id: newUser.employee_id
      },
      201
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllRoles,
  getAllPermissions,
  getRolePermissions,
  updateRolePermissions,
  createRole,
  updateRole,
  deleteRole,
  getAllUsers,
  createUser,
  getUserAccessDetails,
  updateUserRole,
  updateUserPermissions,
  updateUserStatus,
  deleteUser
};
