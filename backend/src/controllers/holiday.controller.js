const holidayService = require('../services/holidayService');
const { Holiday } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get dynamic holidays by year with automatic live calendar synchronization
 * Endpoint: GET /api/holidays?year=2026
 */
const getHolidays = async (req, res, next) => {
  try {
    const year = req.query.year || new Date().getFullYear();
    const holidays = await holidayService.getHolidaysForYear(year);
    return successResponse(res, `Holidays for year ${year} retrieved successfully`, holidays);
  } catch (error) {
    next(error);
  }
};

/**
 * Create custom company holiday
 * Endpoint: POST /api/holidays/custom or POST /api/holidays
 */
const createHoliday = async (req, res, next) => {
  try {
    const { name, holiday_date, type, description, is_optional } = req.body;
    if (!name || !holiday_date) {
      return errorResponse(res, 'Holiday name and date are required', 400);
    }

    const holiday = await holidayService.createCustomHoliday({
      name,
      holiday_date,
      type,
      description,
      is_optional
    });

    return successResponse(res, 'Holiday created successfully', holiday, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Update holiday
 * Endpoint: PUT /api/holidays/:id
 */
const updateHoliday = async (req, res, next) => {
  try {
    const { id } = req.params;
    const holiday = await Holiday.findByPk(id);
    if (!holiday) return errorResponse(res, 'Holiday not found', 404);

    await holiday.update(req.body);
    return successResponse(res, 'Holiday updated successfully', holiday);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete holiday
 * Endpoint: DELETE /api/holidays/:id
 */
const deleteHoliday = async (req, res, next) => {
  try {
    const { id } = req.params;
    const holiday = await Holiday.findByPk(id);
    if (!holiday) return errorResponse(res, 'Holiday not found', 404);

    await holiday.destroy();
    return successResponse(res, 'Holiday deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHolidays,
  createHoliday,
  updateHoliday,
  deleteHoliday
};
