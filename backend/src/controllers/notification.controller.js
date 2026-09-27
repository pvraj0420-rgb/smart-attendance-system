const { Notification, User } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get all notifications
 * Endpoint: GET /api/notifications
 */
const getAllNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.findAll({
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
      order: [['created_at', 'DESC']]
    });
    return successResponse(res, 'Notifications retrieved', notifications);
  } catch (error) {
    next(error);
  }
};

/**
 * Get my notifications
 * Endpoint: GET /api/notifications/my
 */
const getMyNotifications = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthorized', 401);
    const notifications = await Notification.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']]
    });
    return successResponse(res, 'My notifications retrieved', notifications);
  } catch (error) {
    next(error);
  }
};

/**
 * Get unread notifications
 * Endpoint: GET /api/notifications/unread
 */
const getUnreadNotifications = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthorized', 401);
    const notifications = await Notification.findAll({
      where: { user_id: userId, is_read: false },
      order: [['created_at', 'DESC']]
    });
    return successResponse(res, 'Unread notifications retrieved', notifications);
  } catch (error) {
    next(error);
  }
};

/**
 * Create notification
 * Endpoint: POST /api/notifications
 */
const createNotification = async (req, res, next) => {
  try {
    const { user_id, title, message, type } = req.body;
    if (!title || !message) {
      return errorResponse(res, 'Title and message are required', 400);
    }

    const targetUserId = user_id || req.user?.id;
    if (!targetUserId) {
      return errorResponse(res, 'User ID is required', 400);
    }

    const notification = await Notification.create({
      user_id: targetUserId,
      title,
      message,
      type: type || 'INFO',
      is_read: false
    });

    return successResponse(res, 'Notification created successfully', notification, 201);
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
    await notification.save();

    return successResponse(res, 'Notification marked as read', notification);
  } catch (error) {
    next(error);
  }
};

/**
 * Mark all notifications as read
 * Endpoint: PUT /api/notifications/read-all
 */
const markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return errorResponse(res, 'Unauthorized', 401);
    await Notification.update({ is_read: true }, { where: { user_id: userId } });
    return successResponse(res, 'All notifications marked as read');
  } catch (error) {
    next(error);
  }
};

/**
 * Delete notification
 * Endpoint: DELETE /api/notifications/:id
 */
const deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByPk(id);
    if (!notification) return errorResponse(res, 'Notification not found', 404);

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
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification
};
