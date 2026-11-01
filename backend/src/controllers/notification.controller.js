const { Notification, User, Employee, Department } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');
const { Op } = require('sequelize');

/**
 * Get all notifications (Admin / HR view with sender & recipient details)
 * Shows master broadcast records and direct targeted notices without cluttering with fanned-out copies
 * Endpoint: GET /api/notifications or GET /api/admin/notifications
 */
const getAllNotifications = async (req, res, next) => {
  try {
    const { category, priority, target_type, q } = req.query;
    const where = {
      [Op.or]: [
        { user_id: null, related_id: null },
        { target_type: 'SPECIFIC_EMPLOYEE' }
      ]
    };

    if (category && category !== 'ALL') where.category = category;
    if (priority && priority !== 'ALL') where.priority = priority;
    if (target_type && target_type !== 'ALL') where.target_type = target_type;
    if (q) {
      where[Op.and] = [
        {
          [Op.or]: [
            { title: { [Op.like]: `%${q}%` } },
            { message: { [Op.like]: `%${q}%` } },
            { recipient_employee_code: { [Op.like]: `%${q}%` } },
            { recipient_name: { [Op.like]: `%${q}%` } }
          ]
        }
      ];
    }

    const notifications = await Notification.findAll({
      where,
      order: [['created_at', 'DESC']]
    });

    const masterIds = notifications.map((n) => n.id);
    const fannedOut = masterIds.length > 0
      ? await Notification.findAll({
          where: {
            related_id: { [Op.in]: masterIds }
          },
          attributes: ['id', 'related_id', 'is_read', 'recipient_employee_code', 'user_id']
        })
      : [];

    const allEmployees = await Employee.findAll({
      attributes: ['id', 'employee_code', 'status']
    });
    const empStatusMap = {};
    for (const e of allEmployees) {
      empStatusMap[e.employee_code] = (e.status || 'ACTIVE').toUpperCase();
    }

    const enhanced = notifications.map((notif) => {
      const plain = notif.toJSON();
      if (plain.target_type === 'SPECIFIC_EMPLOYEE') {
        const empStatus = empStatusMap[plain.recipient_employee_code] || 'ACTIVE';
        plain.delivery_stats = {
          total: 1,
          active_count: empStatus === 'ACTIVE' ? 1 : 0,
          inactive_count: empStatus === 'INACTIVE' ? 1 : 0,
          read_count: plain.is_read ? 1 : 0,
          unread_count: plain.is_read ? 0 : 1
        };
      } else {
        const copies = fannedOut.filter((f) => f.related_id === plain.id);
        const total = copies.length;
        let readCount = 0;
        let activeCount = 0;
        let inactiveCount = 0;

        for (const c of copies) {
          if (c.is_read) readCount++;
          const empStatus = c.recipient_employee_code ? empStatusMap[c.recipient_employee_code] : 'ACTIVE';
          if (empStatus === 'INACTIVE') {
            inactiveCount++;
          } else {
            activeCount++;
          }
        }

        plain.delivery_stats = {
          total: total,
          active_count: activeCount,
          inactive_count: inactiveCount,
          read_count: readCount,
          unread_count: total - readCount
        };
      }
      return plain;
    });

    return successResponse(res, 'Notifications retrieved', enhanced);
  } catch (error) {
    next(error);
  }
};

/**
 * Get notifications for authenticated user (Scoped to current user's inbox)
 * Endpoint: GET /api/notifications/my
 */
const getMyNotifications = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthorized', 401);

    const userEmployee = req.user?.employee || (req.user?.employee_id ? await Employee.findByPk(req.user.employee_id) : null);
    const empCode = userEmployee?.employee_code;

    const targetConditions = [
      { user_id: userId }
    ];

    if (empCode) {
      targetConditions.push({ recipient_employee_code: empCode });
    }

    // Also include unassigned broadcast items if any exist
    targetConditions.push(
      { target_type: 'ALL_EMPLOYEES', user_id: null },
      { target_type: 'ALL', user_id: null }
    );

    const where = {
      [Op.or]: targetConditions
    };

    const { category, is_read, q } = req.query;
    if (category && category !== 'ALL') where.category = category;
    if (is_read !== undefined && is_read !== '') where.is_read = is_read === 'true';
    if (q) {
      where[Op.and] = [
        {
          [Op.or]: [
            { title: { [Op.like]: `%${q}%` } },
            { message: { [Op.like]: `%${q}%` } }
          ]
        }
      ];
    }

    const notifications = await Notification.findAll({
      where,
      order: [['created_at', 'DESC']]
    });

    return successResponse(res, 'My notifications retrieved', notifications);
  } catch (error) {
    next(error);
  }
};

/**
 * Get unread notifications for authenticated user
 * Endpoint: GET /api/notifications/unread
 */
const getUnreadNotifications = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthorized', 401);

    const userEmployee = req.user?.employee || (req.user?.employee_id ? await Employee.findByPk(req.user.employee_id) : null);
    const empCode = userEmployee?.employee_code;

    const targetConditions = [
      { user_id: userId, is_read: false }
    ];
    if (empCode) {
      targetConditions.push({ recipient_employee_code: empCode, is_read: false });
    }

    const notifications = await Notification.findAll({
      where: {
        [Op.or]: targetConditions
      },
      order: [['created_at', 'DESC']],
      limit: 15
    });

    return successResponse(res, 'Unread notifications retrieved', notifications);
  } catch (error) {
    next(error);
  }
};

/**
 * Get unread notification count for badge in Header
 * Endpoint: GET /api/notifications/unread-count
 */
const getUnreadCount = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthorized', 401);

    const userEmployee = req.user?.employee || (req.user?.employee_id ? await Employee.findByPk(req.user.employee_id) : null);
    const empCode = userEmployee?.employee_code;

    const targetConditions = [
      { user_id: userId, is_read: false }
    ];
    if (empCode) {
      targetConditions.push({ recipient_employee_code: empCode, is_read: false });
    }

    const count = await Notification.count({
      where: {
        [Op.or]: targetConditions
      }
    });

    return successResponse(res, 'Unread count retrieved', { unread_count: count });
  } catch (error) {
    next(error);
  }
};

/**
 * Real-time Employee ID validation for Compose Notification Form
 * Supports both ACTIVE and INACTIVE employees
 * Endpoint: GET /api/notifications/validate-employee/:code
 */
const validateEmployeeCode = async (req, res, next) => {
  try {
    const { code } = req.params;
    if (!code || !code.trim()) {
      return errorResponse(res, 'Employee ID / Code is required', 400);
    }

    const employee = await Employee.findOne({
      where: {
        employee_code: code.trim()
      },
      include: [
        { model: Department, as: 'department', attributes: ['id', 'name', 'code'] }
      ]
    });

    if (!employee) {
      return errorResponse(res, `No employee found with ID '${code}'`, 404);
    }

    return successResponse(res, 'Employee verified successfully', {
      id: employee.id,
      employee_code: employee.employee_code,
      full_name: `${employee.first_name} ${employee.last_name}`,
      email: employee.email,
      department: employee.department?.name || 'General Staff',
      status: (employee.status || 'ACTIVE').toUpperCase()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get summary breakdown of potential recipients (Active vs Inactive)
 * Endpoint: GET /api/notifications/recipients-summary
 */
const getRecipientSummary = async (req, res, next) => {
  try {
    const allEmployees = await Employee.findAll({
      attributes: ['id', 'status', 'employee_code']
    });
    const allUsers = await User.findAll({
      attributes: ['id', 'status', 'role', 'role_id']
    });

    const totalEmployees = allEmployees.length;
    const activeEmployees = allEmployees.filter(
      (e) => (e.status || 'ACTIVE').toUpperCase() === 'ACTIVE'
    ).length;
    const inactiveEmployees = totalEmployees - activeEmployees;

    const hrUsers = allUsers.filter((u) => {
      const r = String(u.role || '').toLowerCase();
      return ['admin', 'hr_admin', 'admin_hr', 'hr'].includes(r) || [1, 3].includes(u.role_id);
    });

    return successResponse(res, 'Recipient summary retrieved', {
      all_employees: {
        total: totalEmployees,
        active: activeEmployees,
        inactive: inactiveEmployees
      },
      all_users: {
        total: allUsers.length,
        active: allUsers.filter((u) => (u.status || 'ACTIVE').toUpperCase() === 'ACTIVE').length,
        inactive: allUsers.filter((u) => (u.status || 'ACTIVE').toUpperCase() !== 'ACTIVE').length
      },
      all_hr: {
        total: hrUsers.length,
        active: hrUsers.filter((u) => (u.status || 'ACTIVE').toUpperCase() === 'ACTIVE').length,
        inactive: hrUsers.filter((u) => (u.status || 'ACTIVE').toUpperCase() !== 'ACTIVE').length
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get detailed recipient delivery list and status (Active/Inactive, Read/Unread) for a notification
 * Endpoint: GET /api/notifications/:id/recipients
 */
const getNotificationRecipients = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByPk(id);
    if (!notification) {
      return errorResponse(res, 'Notification not found', 404);
    }

    let recipientRecords = [];
    if (notification.target_type === 'SPECIFIC_EMPLOYEE') {
      recipientRecords = [notification];
    } else {
      recipientRecords = await Notification.findAll({
        where: { related_id: notification.id },
        order: [['recipient_name', 'ASC']]
      });

      // Fallback for notifications created before related_id linkage
      if (recipientRecords.length === 0 && !notification.user_id) {
        recipientRecords = await Notification.findAll({
          where: {
            title: notification.title,
            sender_id: notification.sender_id,
            user_id: { [Op.ne]: null }
          },
          order: [['recipient_name', 'ASC']]
        });
      }
    }

    // Enrich recipients with Employee & Department data
    const employees = await Employee.findAll({
      include: [{ model: Department, as: 'department', attributes: ['id', 'name', 'code'] }]
    });
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'status', 'employee_id']
    });

    const empMap = {};
    for (const e of employees) {
      empMap[e.employee_code] = e;
      if (e.id) empMap[`id_${e.id}`] = e;
    }
    const userMap = {};
    for (const u of users) {
      userMap[u.id] = u;
    }

    let activeCount = 0;
    let inactiveCount = 0;
    let readCount = 0;

    const formattedRecipients = recipientRecords.map((r) => {
      const u = r.user_id ? userMap[r.user_id] : null;
      const emp =
        (r.recipient_employee_code ? empMap[r.recipient_employee_code] : null) ||
        (u?.employee_id ? empMap[`id_${u.employee_id}`] : null);

      const empStatus = (emp?.status || u?.status || 'ACTIVE').toUpperCase();
      const isActive = empStatus === 'ACTIVE';

      if (isActive) activeCount++;
      else inactiveCount++;

      if (r.is_read) readCount++;

      return {
        id: r.id,
        user_id: r.user_id,
        name:
          r.recipient_name ||
          (emp ? `${emp.first_name} ${emp.last_name}` : u?.name || 'Staff Member'),
        employee_code: r.recipient_employee_code || emp?.employee_code || 'N/A',
        department: emp?.department?.name || 'General Staff',
        status: empStatus,
        is_read: Boolean(r.is_read),
        read_at: r.read_at,
        created_at: r.created_at
      };
    });

    return successResponse(res, 'Notification recipients retrieved', {
      notification,
      stats: {
        total: formattedRecipients.length,
        active_count: activeCount,
        inactive_count: inactiveCount,
        read_count: readCount,
        unread_count: formattedRecipients.length - readCount
      },
      recipients: formattedRecipients
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Send Role-based or Employee ID-targeted Notification
 * Supports ALL_EMPLOYEES (Both Active & Inactive), ACTIVE_EMPLOYEES, INACTIVE_EMPLOYEES, ALL_HR, SPECIFIC_EMPLOYEE
 * Endpoint: POST /api/notifications or POST /api/admin/notifications
 */
const createNotification = async (req, res, next) => {
  try {
    const {
      title,
      message,
      target_type = 'ALL_EMPLOYEES',
      employee_code,
      category = 'GENERAL',
      priority = 'NORMAL',
      type = 'SYSTEM'
    } = req.body;

    if (!title || !title.trim() || !message || !message.trim()) {
      return errorResponse(res, 'Notification title and message body are required.', 400);
    }

    // 1. Derive sender identity from authenticated session / JWT token
    const senderId = req.user?.id;
    const senderName = req.user?.name || 'Administrator';
    const rawRole = String(req.user?.role || '').toLowerCase();
    const senderRole =
      rawRole === 'admin' || rawRole === 'super_admin' ? 'ADMIN' :
      rawRole === 'hr_admin' || rawRole === 'admin_hr' || rawRole === 'hr' ? 'HR' : 'EMPLOYEE';

    if (senderRole === 'EMPLOYEE') {
      return errorResponse(res, 'Forbidden: Employees cannot send broadcast or targeted notifications.', 403);
    }

    if (target_type === 'ALL_HR' && senderRole !== 'ADMIN') {
      return errorResponse(res, 'Forbidden: Only Super Administrators can send notifications to All HR staff.', 403);
    }

    // 2. Duplicate / Idempotency Protection (prevent double sends within 30 seconds)
    const thirtySecondsAgo = new Date(Date.now() - 30 * 1000);
    const existingDuplicate = await Notification.findOne({
      where: {
        title: title.trim(),
        sender_id: senderId,
        target_type,
        created_at: {
          [Op.gte]: thirtySecondsAgo
        }
      }
    });

    if (existingDuplicate) {
      return errorResponse(res, 'Duplicate notification detected. Please wait a moment before sending again.', 429);
    }

    // 3. Handle SPECIFIC_EMPLOYEE targeting (Active or Inactive)
    if (target_type === 'SPECIFIC_EMPLOYEE') {
      if (!employee_code || !employee_code.trim()) {
        return errorResponse(res, 'Employee ID is required when targeting a specific employee.', 400);
      }

      const employee = await Employee.findOne({
        where: { employee_code: employee_code.trim() }
      });

      if (!employee) {
        return errorResponse(res, `Recipient verification failed: Employee with ID '${employee_code}' does not exist.`, 404);
      }

      const recipientName = `${employee.first_name} ${employee.last_name}`;
      const recipientEmployeeCode = employee.employee_code;

      const targetUser = await User.findOne({
        where: {
          [Op.or]: [
            { employee_id: employee.id },
            { email: employee.email }
          ]
        }
      });

      const notification = await Notification.create({
        user_id: targetUser ? targetUser.id : null,
        title: title.trim(),
        message: message.trim(),
        type: type || 'SYSTEM',
        category: category || 'GENERAL',
        priority: priority || 'NORMAL',
        target_type: 'SPECIFIC_EMPLOYEE',
        sender_id: senderId,
        sender_name: senderName,
        sender_role: senderRole,
        recipient_employee_code: recipientEmployeeCode,
        recipient_name: recipientName,
        is_read: false
      });

      return successResponse(
        res,
        `Notification sent successfully to ${recipientName} (${(employee.status || 'ACTIVE').toUpperCase()})`,
        notification,
        201
      );
    }

    // 4. Handle Broadcasts (ALL_EMPLOYEES, ACTIVE_EMPLOYEES, INACTIVE_EMPLOYEES, ALL_HR)
    const displayRecipient =
      target_type === 'ALL_HR' ? 'All HR Personnel' :
      target_type === 'ACTIVE_EMPLOYEES' ? 'All Active Employees' :
      target_type === 'INACTIVE_EMPLOYEES' ? 'All Inactive Employees' :
      'All Employees (Active & Inactive)';

    // A) Create Master Broadcast Record for Admin History
    const masterRecord = await Notification.create({
      user_id: null,
      related_id: null,
      title: title.trim(),
      message: message.trim(),
      type: type || 'SYSTEM',
      category: category || 'GENERAL',
      priority: priority || 'NORMAL',
      target_type: target_type || 'ALL_EMPLOYEES',
      sender_id: senderId,
      sender_name: senderName,
      sender_role: senderRole,
      recipient_employee_code: null,
      recipient_name: displayRecipient,
      is_read: false
    });

    // B) Fan out individual notification copies to target users & employees (both active & inactive)
    const allEmployees = await Employee.findAll({
      include: [{ model: Department, as: 'department' }]
    });

    const allUsers = await User.findAll({
      include: [{ model: Employee, as: 'employee' }]
    });

    let targetUsers = [];
    let standaloneEmployees = [];

    if (target_type === 'ALL_HR') {
      targetUsers = allUsers.filter((u) => {
        const r = String(u.role || '').toLowerCase();
        return ['admin', 'hr_admin', 'admin_hr', 'hr'].includes(r) || [1, 3].includes(u.role_id);
      });
    } else if (target_type === 'ACTIVE_EMPLOYEES') {
      targetUsers = allUsers.filter((u) => {
        const userActive = (u.status || 'ACTIVE').toUpperCase() === 'ACTIVE';
        const empActive = u.employee ? (u.employee.status || 'ACTIVE').toUpperCase() === 'ACTIVE' : true;
        return userActive && empActive;
      });
      standaloneEmployees = allEmployees.filter((e) => {
        const hasUser = allUsers.some((u) => u.employee_id === e.id || u.email === e.email);
        return !hasUser && (e.status || 'ACTIVE').toUpperCase() === 'ACTIVE';
      });
    } else if (target_type === 'INACTIVE_EMPLOYEES') {
      targetUsers = allUsers.filter((u) => {
        const userInactive = (u.status || '').toUpperCase() === 'INACTIVE';
        const empInactive = u.employee ? (u.employee.status || '').toUpperCase() === 'INACTIVE' : false;
        return userInactive || empInactive;
      });
      standaloneEmployees = allEmployees.filter((e) => {
        const hasUser = allUsers.some((u) => u.employee_id === e.id || u.email === e.email);
        return !hasUser && (e.status || '').toUpperCase() === 'INACTIVE';
      });
    } else {
      // ALL_EMPLOYEES: Both Active and Inactive
      targetUsers = allUsers;
      standaloneEmployees = allEmployees.filter((e) => {
        return !allUsers.some((u) => u.employee_id === e.id || u.email === e.email);
      });
    }

    const inboxRecords = [];

    for (const u of targetUsers) {
      inboxRecords.push({
        user_id: u.id,
        related_id: masterRecord.id,
        title: title.trim(),
        message: message.trim(),
        type: type || 'SYSTEM',
        category: category || 'GENERAL',
        priority: priority || 'NORMAL',
        target_type: target_type || 'ALL_EMPLOYEES',
        sender_id: senderId,
        sender_name: senderName,
        sender_role: senderRole,
        recipient_employee_code: u.employee?.employee_code || null,
        recipient_name: u.name,
        is_read: false
      });
    }

    for (const emp of standaloneEmployees) {
      inboxRecords.push({
        user_id: null,
        related_id: masterRecord.id,
        title: title.trim(),
        message: message.trim(),
        type: type || 'SYSTEM',
        category: category || 'GENERAL',
        priority: priority || 'NORMAL',
        target_type: target_type || 'ALL_EMPLOYEES',
        sender_id: senderId,
        sender_name: senderName,
        sender_role: senderRole,
        recipient_employee_code: emp.employee_code,
        recipient_name: `${emp.first_name} ${emp.last_name}`,
        is_read: false
      });
    }

    if (inboxRecords.length > 0) {
      await Notification.bulkCreate(inboxRecords);
    }

    return successResponse(
      res,
      `Notification dispatched to ${inboxRecords.length} recipients (both active & inactive) successfully.`,
      masterRecord,
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Mark single notification as read
 * Endpoint: PUT /api/notifications/:id/read
 */
const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const notification = await Notification.findByPk(id);
    if (!notification) return errorResponse(res, 'Notification not found', 404);

    if (notification.user_id === userId || !notification.user_id) {
      notification.is_read = true;
      notification.read_at = new Date();
      await notification.save();
    }

    return successResponse(res, 'Notification marked as read', notification);
  } catch (error) {
    next(error);
  }
};

/**
 * Mark all notifications as read for current user
 * Scoped strictly to current user's inbox so it never clears notifications for other employees
 * Endpoint: PUT /api/notifications/read-all
 */
const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthorized', 401);

    const userEmployee = req.user?.employee || (req.user?.employee_id ? await Employee.findByPk(req.user.employee_id) : null);
    const empCode = userEmployee?.employee_code;

    const targetConditions = [
      { user_id: userId }
    ];
    if (empCode) {
      targetConditions.push({ recipient_employee_code: empCode });
    }

    await Notification.update(
      { is_read: true, read_at: new Date() },
      {
        where: {
          [Op.or]: targetConditions,
          is_read: false
        }
      }
    );

    return successResponse(res, 'All notifications marked as read');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete notification (Admin only or owner)
 * Endpoint: DELETE /api/notifications/:id
 */
const deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByPk(id);
    if (!notification) return errorResponse(res, 'Notification not found', 404);

    const userRole = String(req.user?.role || '').toLowerCase();
    const isSuperAdmin = userRole === 'admin' || userRole === 'super_admin';

    if (!isSuperAdmin && notification.sender_id !== req.user?.id && notification.user_id !== req.user?.id) {
      return errorResponse(res, 'Forbidden: You cannot delete this notification.', 403);
    }

    // If deleting a master broadcast, also clean up the fanned out copies
    if (!notification.user_id) {
      await Notification.destroy({
        where: {
          [Op.or]: [
            { id: notification.id },
            { related_id: notification.id },
            {
              title: notification.title,
              sender_id: notification.sender_id,
              target_type: notification.target_type
            }
          ]
        }
      });
    } else {
      await notification.destroy();
    }

    return successResponse(res, 'Notification deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllNotifications,
  getMyNotifications,
  getUnreadNotifications,
  getUnreadCount,
  validateEmployeeCode,
  getRecipientSummary,
  getNotificationRecipients,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification
};
