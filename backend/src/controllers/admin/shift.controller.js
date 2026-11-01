const { Shift, Employee } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

const getAllShifts = async (req, res, next) => {
  try {
    const shifts = await Shift.findAll({
      include: [{ model: Employee, as: 'employees', attributes: ['id'] }]
    });

    const formatted = shifts.map(s => ({
      id: s.id,
      name: s.name,
      type: s.type,
      start_time: s.start_time,
      end_time: s.end_time,
      grace_minutes: s.grace_minutes,
      break_minutes: s.break_minutes,
      half_day_time: s.half_day_time,
      absent_cutoff_time: s.absent_cutoff_time,
      overtime_start_time: s.overtime_start_time,
      employee_count: s.employees?.length || 0,
      status: s.status
    }));

    return successResponse(res, 'Shifts retrieved', formatted);
  } catch (error) {
    next(error);
  }
};

const getShiftById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shift = await Shift.findByPk(id, {
      include: [{ model: Employee, as: 'employees' }]
    });
    if (!shift) return errorResponse(res, 'Shift not found', 404);

    return successResponse(res, 'Shift retrieved', shift);
  } catch (error) {
    next(error);
  }
};

const createShift = async (req, res, next) => {
  try {
    const {
      name,
      type,
      start_time,
      end_time,
      grace_minutes,
      break_minutes,
      half_day_time,
      absent_cutoff_time,
      overtime_start_time
    } = req.body;

    if (!name || !start_time || !end_time) {
      return errorResponse(res, 'Shift name, start time, and end time are required', 400);
    }

    const shift = await Shift.create({
      name,
      type: type || 'Morning',
      start_time,
      end_time,
      grace_minutes: grace_minutes !== undefined ? grace_minutes : 15,
      break_minutes: break_minutes !== undefined ? break_minutes : 60,
      half_day_time: half_day_time || null,
      absent_cutoff_time: absent_cutoff_time || null,
      overtime_start_time: overtime_start_time || null,
      status: 'ACTIVE'
    });

    return successResponse(res, 'Shift created successfully', shift, 201);
  } catch (error) {
    next(error);
  }
};

const updateShift = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shift = await Shift.findByPk(id);
    if (!shift) return errorResponse(res, 'Shift not found', 404);

    await shift.update(req.body);
    return successResponse(res, 'Shift updated successfully', shift);
  } catch (error) {
    next(error);
  }
};

const deleteShift = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shift = await Shift.findByPk(id);
    if (!shift) return errorResponse(res, 'Shift not found', 404);

    await shift.update({ status: 'INACTIVE' });
    return successResponse(res, 'Shift deactivated successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllShifts,
  getShiftById,
  createShift,
  updateShift,
  deleteShift
};
