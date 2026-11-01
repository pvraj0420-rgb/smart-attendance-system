const { Notification, User, Employee, Department } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');
const { Op } = require('sequelize');

/**
 * Get all notifications (Admin / HR view with sender & recipient details)
 * Endpoint: GET /api/notifications or GET /api/admin/notifications
 */
const getAllNotifications = async (req, res, next) => {
  try {
    const { category, priority, target_type, q } = req.query;
    const where = {};

    if (category && category !== 'ALL') where.category = category;
    if (priority && priority !== 'ALL') where.priority = priority;
    if (target_type && target_type !== 'ALL') where.target_type = target_type;
    if (q) {
      where[Op.or] = [
        { title: { [Op.like]: `%${q}%` } },
        { message: { [Op.like]: `%${q}%` } },
        { recipient_employee_code: { [Op.like]: `%${q}%` } },
        { recipient_name: { [Op.like]: `%${q}%` } }
      ];
    }

    const notifications = await Notification.findAll({
      where,
      order: [['created_at', 'DESC']]
    });

    return successResponse(res, 'Notifications retrieved', notifications);
  } catch (error) {
    next(error);
  }
};

/**
 * Get notifications for authenticated user (Scoped to current user & authorized broadcasts)
 * Endpoint: GET /api/notifications/my
 */
const getMyNotifications = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthorized', 401);

    const userRole = String(req.user?.role || '').toLowerCase();
    const isSuperAdmin = userRole === 'admin' || userRole === 'super_admin';
    const isHR = userRole === 'hr_admin' || userRole === 'admin_hr' || userRole === 'hr';

    // Build role-scoped condition
    const targetConditions = [
      { user_id: userId },
      { target_type: 'ALL_EMPLOYEES' },
      { user_id: null } // System-wide broadcast
    ];

    if (isSuperAdmin || isHR) {
      targetConditions.push({ target_type: 'ALL_HR' });
    }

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

    const userRole = String(req.user?.role || '').toLowerCase();
    const isSuperAdmin = userRole === 'admin' || userRole === 'super_admin';
    const isHR = userRole === 'hr_admin' || userRole === 'admin_hr' || userRole === 'hr';

    const targetConditions = [
      { user_id: userId },
      { target_type: 'ALL_EMPLOYEES' },
      { user_id: null }
    ];

    if (isSuperAdmin || isHR) {
      targetConditions.push({ target_type: 'ALL_HR' });
    }

    const notifications = await Notification.findAll({
      where: {
        [Op.or]: targetConditions,
        is_read: false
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

    const userRole = String(req.user?.role || '').toLowerCase();
    const isSuperAdmin = userRole === 'admin' || userRole === 'super_admin';
    const isHR = userRole === 'hr_admin' || userRole === 'admin_hr' || userRole === 'hr';

    const targetConditions = [
      { user_id: userId },
      { target_type: 'ALL_EMPLOYEES' },
      { user_id: null }
    ];

    if (isSuperAdmin || isHR) {
      targetConditions.push({ target_type: 'ALL_HR' });
    }

    const count = await Notification.count({
      where: {
        [Op.or]: targetConditions,
        is_read: false
      }
    });

    return successResponse(res, 'Unread count retrieved', { unread_count: count });
  } catch (error) {
    next(error);
  }
};

/**
 * Real-time Employee ID validation for Compose Notification Form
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
      return errorResponse(res, `No active employee found with ID '${code}'`, 404);
    }

    return successResponse(res, 'Employee verified successfully', {
      id: employee.id,
      employee_code: employee.employee_code,
      full_name: `${employee.first_name} ${employee.last_name}`,
      email: employee.email,
      department: employee.department?.name || 'General Staff',
      status: employee.status
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Send Role-based or Employee ID-targeted Notification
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

    // 1. Derive sender identity from authenticated session / JWT token (Never trust client body)
    const senderId = req.user?.id;
    const senderName = req.user?.name || 'Administrator';
    const rawRole = String(req.user?.role || '').toLowerCase();
    const senderRole =
      rawRole === 'admin' || rawRole === 'super_admin' ? 'ADMIN' :
      rawRole === 'hr_admin' || rawRole === 'admin_hr' || rawRole === 'hr' ? 'HR' : 'EMPLOYEE';

    // 2. Enforce Role-Based Sending Permissions:
    // Admin: can send to ALL_HR, ALL_EMPLOYEES, SPECIFIC_EMPLOYEE
    // HR: can send to ALL_EMPLOYEES, SPECIFIC_EMPLOYEE
    if (senderRole === 'EMPLOYEE') {
      return errorResponse(res, 'Forbidden: Employees cannot send broadcast or targeted notifications.', 403);
    }

    if (target_type === 'ALL_HR' && senderRole !== 'ADMIN') {
      return errorResponse(res, 'Forbidden: Only Super Administrators can send notifications to All HR staff.', 403);
    }

    let targetUserId = null;
    let recipientName = null;
    let recipientEmployeeCode = null;

    // 3. Employee ID Targeting Validation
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

      recipientName = `${employee.first_name} ${employee.last_name}`;
      recipientEmployeeCode = employee.employee_code;

      // Find user account linked to this employee
      const targetUser = await User.findOne({
        where: {
          [Op.or]: [
            { employee_id: employee.id },
            { email: employee.email }
          ]
        }
      });

      if (targetUser) {
        targetUserId = targetUser.id;
      }
    }

    // 4. Duplicate / Idempotency Protection (prevent double sends within 30 seconds)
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

    // 5. Persist Notification to MySQL
    const notification = await Notification.create({
      user_id: targetUserId,
      title: title.trim(),
      message: message.trim(),
      type: type || 'SYSTEM',
      category: category || 'GENERAL',
      priority: priority || 'NORMAL',
      target_type: target_type || 'ALL_EMPLOYEES',
      sender_id: senderId,
      sender_name: senderName,
      sender_role: senderRole,
      recipient_employee_code: recipientEmployeeCode,
      recipient_name: recipientName,
      is_read: false
    });

    return successResponse(res, 'Notification sent and saved successfully.', notification, 201);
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
    const notification = await Notification.findByPk(id);
    if (!notification) return errorResponse(res, 'Notification not found', 404);

    notification.is_read = true;
    notification.read_at = new Date();
    await notification.save();

    return successResponse(res, 'Notification marked as read', notification);
  } catch (error) {
    next(error);
  }
};

/**
 * Mark all notifications as read for current user
 * Endpoint: PUT /api/notifications/read-all
 */
const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthorized', 401);

    const userRole = String(req.user?.role || '').toLowerCase();
    const isSuperAdmin = userRole === 'admin' || userRole === 'super_admin';
    const isHR = userRole === 'hr_admin' || userRole === 'admin_hr' || userRole === 'hr';

    const targetConditions = [
      { user_id: userId },
      { target_type: 'ALL_EMPLOYEES' },
      { user_id: null }
    ];

    if (isSuperAdmin || isHR) {
      targetConditions.push({ target_type: 'ALL_HR' });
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

    if (!isSuperAdmin && notification.sender_id !== req.user?.id) {
      return errorResponse(res, 'Forbidden: You cannot delete this notification.', 403);
    }

    await notification.destroy();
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
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification
};
