const { Announcement, User } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get all announcements
 * Endpoint: GET /api/announcements
 */
const getAllAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Announcement.findAll({
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }],
      order: [['created_at', 'DESC']]
    });
    return successResponse(res, 'Announcements retrieved successfully', announcements);
  } catch (error) {
    next(error);
  }
};

/**
 * Get announcement by ID
 * Endpoint: GET /api/announcements/:id
 */
const getAnnouncementById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findByPk(id, {
      include: [{ model: User, as: 'creator', attributes: ['id', 'name', 'email'] }]
    });
    if (!announcement) return errorResponse(res, 'Announcement not found', 404);

    return successResponse(res, 'Announcement retrieved', announcement);
  } catch (error) {
    next(error);
  }
};

/**
 * Create announcement
 * Endpoint: POST /api/announcements
 */
const createAnnouncement = async (req, res, next) => {
  try {
    const { title, message, audience, start_date, end_date, status } = req.body;
    if (!title || !message) return errorResponse(res, 'Title and message are required', 400);

    const announcement = await Announcement.create({
      title,
      message,
      audience: audience || 'ALL',
      start_date,
      end_date,
      status: status || 'ACTIVE',
      created_by: req.user?.id || null
    });

    return successResponse(res, 'Announcement published successfully', announcement, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Update announcement
 * Endpoint: PUT /api/announcements/:id
 */
const updateAnnouncement = async (req, res, next) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findByPk(id);
    if (!announcement) return errorResponse(res, 'Announcement not found', 404);

    await announcement.update(req.body);
    return successResponse(res, 'Announcement updated successfully', announcement);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete announcement
 * Endpoint: DELETE /api/announcements/:id
 */
const deleteAnnouncement = async (req, res, next) => {
  try {
    const { id } = req.params;
    const announcement = await Announcement.findByPk(id);
    if (!announcement) return errorResponse(res, 'Announcement not found', 404);

    await announcement.destroy();
    return successResponse(res, 'Announcement deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement
};
