const holidayService = require('../services/holidayService');
const { Holiday } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Get dynamic holidays by year with automatic live calendar synchronization & caching
 * Endpoint: GET /api/holidays?year=2026&country=IN&region=GJ
 */
const getHolidays = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year, 10) || new Date().getFullYear();
    const { country, region, forceSync, category, scope } = req.query;

    const holidays = await holidayService.getHolidaysForYear(year, {
      country,
      region,
      category,
      scope,
      forceSync: forceSync === 'true' || forceSync === true
    });

    return successResponse(res, `Holidays for year ${year} retrieved successfully`, holidays);
  } catch (error) {
    next(error);
  }
};

/**
 * Get holiday by ID
 * Endpoint: GET /api/holidays/:id
 */
const getHolidayById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const holiday = await Holiday.findByPk(id);
    if (!holiday) return errorResponse(res, 'Holiday not found', 404);

    return successResponse(res, 'Holiday details retrieved', holiday);
  } catch (error) {
    next(error);
  }
};

/**
 * Create custom or international holiday (HR/Admin only)
 * Endpoint: POST /api/holidays/custom or POST /api/holidays
 */
const createHoliday = async (req, res, next) => {
  try {
    const {
      name,
      holiday_date,
      type,
      category,
      scope,
      state,
      region_city,
      classification,
      verification_status,
      publish_status,
      description,
      is_optional,
      country,
      region,
      broadcast_notification
    } = req.body;

    if (!name || !holiday_date) {
      return errorResponse(res, 'Holiday name and date are required', 400);
    }

    const holiday = await holidayService.createCustomHoliday({
      name,
      holiday_date,
      type: type || 'Company Holiday',
      category: category || 'Company Holiday',
      scope: scope || 'State / Province',
      state,
      region_city,
      classification: classification || 'FIXED',
      verification_status: verification_status || 'VERIFIED',
      publish_status: publish_status || 'PUBLISHED',
      description,
      is_optional,
      country,
      region,
      broadcast_notification: Boolean(broadcast_notification)
    }, req.user);

    return successResponse(res, 'Holiday created successfully', holiday, 201);
  } catch (error) {
    if (error.status) return errorResponse(res, error.message, error.status);
    next(error);
  }
};

/**
 * Update holiday (HR/Admin only)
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
 * Delete holiday (HR/Admin only)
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

/**
 * Manual Holiday Sync Trigger (HR/Admin only)
 * Endpoint: POST /api/holidays/sync
 */
const syncHolidays = async (req, res, next) => {
  try {
    const year = parseInt(req.body.year || req.query.year, 10) || new Date().getFullYear();
    const { country, region } = req.body;

    const count = await holidayService.synchronizeCalendarHolidays(year, country, region);
    const updatedHolidays = await holidayService.getHolidaysForYear(year, { country, region });

    return successResponse(res, `Successfully synchronized ${count} holidays from live calendar provider for year ${year}`, {
      year,
      synchronized_count: count,
      holidays: updatedHolidays
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Bulk import holidays from Excel or CSV
 * Endpoint: POST /api/holidays/import or POST /api/admin/holidays/import
 */
const bulkImportHolidays = async (req, res, next) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return errorResponse(res, 'No holiday records provided for import', 400);
    }

    const created = [];
    for (const rec of records) {
      const name = rec.name || rec['Holiday Name'] || rec['holiday_name'] || rec['Title'];
      const dateVal = rec.holiday_date || rec.date || rec['Date'] || rec['Holiday Date'];
      if (!name || !dateVal) continue;

      const d = new Date(dateVal);
      const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
      const dayName = isNaN(d.getTime()) ? '' : daysOfWeek[d.getDay()];
      const dayNum = isNaN(d.getTime()) ? '' : String(d.getDate()).padStart(2, '0');
      const monthShort = isNaN(d.getTime()) ? '' : months[d.getMonth()];

      const [holiday] = await Holiday.findOrCreate({
        where: { holiday_date: dateVal },
        defaults: {
          name: name.trim(),
          holiday_date: dateVal,
          day: dayNum,
          day_name: dayName,
          month: monthShort,
          description: rec.description || rec['Description'] || '',
          type: rec.type || rec['Type'] || 'Company Holiday',
          category: rec.category || rec['Category'] || 'Company Holiday',
          source: 'company',
          is_custom: true,
          status: 'ACTIVE'
        }
      });
      created.push(holiday);
    }
    return successResponse(res, `Successfully imported ${created.length} holidays`, { count: created.length, created });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHolidays,
  getHolidayById,
  createHoliday,
  updateHoliday,
  deleteHoliday,
  syncHolidays,
  bulkImportHolidays
};
