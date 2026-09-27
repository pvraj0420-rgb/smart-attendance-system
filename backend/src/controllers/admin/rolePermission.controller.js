const { Role, Permission, RolePermission, User, AuditLog } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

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
    const role = await Role.findById(id);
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

    const role = await Role.findById(id);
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
    }).catch(() => {});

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
    const { name, description, permission_ids = [] } = req.body;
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

    if (Array.isArray(permission_ids) && permission_ids.length > 0) {
      const records = permission_ids.map(pId => ({
        role_id: newRole.id,
        permission_id: parseInt(pId, 10)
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
    }).catch(() => {});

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

    const role = await Role.findById(id);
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
    const role = await Role.findById(id);
    if (!role) {
      return errorResponse(res, 'Role not found', 404);
    }

    if (role.name === 'admin' || role.name === 'hr_admin' || role.name === 'employee' || role.id <= 3) {
      return errorResponse(res, 'System default roles (Super Admin, HR, Employee) cannot be deleted', 400);
    }

    // Check if any users are assigned
    const assignedUsers = await User.count({ where: { role_id: id } });
    if (assignedUsers > 0) {
      return errorResponse(res, `Cannot delete role. It is currently assigned to ${assignedUsers} user(s).`, 400);
    }

    await RolePermission.destroy({ where: { role_id: id } });
    await role.destroy();

    await AuditLog.create({
      user_id: req.user?.id || 1,
      user_name: req.user?.name || 'Super Administrator',
      action: 'DELETE_ROLE',
      module: 'ROLES_PERMISSIONS',
      description: `Deleted custom role: ${role.name}`,
      ip_address: req.ip || '127.0.0.1'
    }).catch(() => {});

    return successResponse(res, 'Role deleted successfully');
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
  deleteRole
};
