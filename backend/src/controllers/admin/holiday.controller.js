const { Holiday } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

const getAllHolidays = async (req, res, next) => {
  try {
    const holidays = await Holiday.findAll({
      order: [['holiday_date', 'ASC']]
    });
    return successResponse(res, 'Holidays retrieved', holidays);
  } catch (error) {
    next(error);
  }
};

const createHoliday = async (req, res, next) => {
  try {
    const { name, holiday_date, type, description } = req.body;
    if (!name || !holiday_date) return errorResponse(res, 'Name and date are required', 400);

    const d = new Date(holiday_date);
    const day = String(d.getDate()).padStart(2, '0');
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const month = months[d.getMonth()];

    const holiday = await Holiday.create({
      name,
      holiday_date,
      day,
      month,
      type: type || 'National Holiday',
      description,
      status: 'ACTIVE'
    });

    return successResponse(res, 'Holiday created', holiday, 201);
  } catch (error) {
    next(error);
  }
};

const updateHoliday = async (req, res, next) => {
  try {
    const { id } = req.params;
    const holiday = await Holiday.findByPk(id);
    if (!holiday) return errorResponse(res, 'Holiday not found', 404);

    await holiday.update(req.body);
    return successResponse(res, 'Holiday updated', holiday);
  } catch (error) {
    next(error);
  }
};

const deleteHoliday = async (req, res, next) => {
  try {
    const { id } = req.params;
    const holiday = await Holiday.findByPk(id);
    if (!holiday) return errorResponse(res, 'Holiday not found', 404);

    await holiday.destroy();
    return successResponse(res, 'Holiday deleted');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllHolidays,
  createHoliday,
  updateHoliday,
  deleteHoliday
};
