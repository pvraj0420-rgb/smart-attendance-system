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
      overtime_start_time,
      status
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
      status: status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE'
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

    const {
      name,
      type,
      start_time,
      end_time,
      grace_minutes,
      break_minutes,
      half_day_time,
      absent_cutoff_time,
      overtime_start_time,
      status
    } = req.body;

    await shift.update({
      ...(name !== undefined && { name }),
      ...(type !== undefined && { type }),
      ...(start_time !== undefined && { start_time }),
      ...(end_time !== undefined && { end_time }),
      ...(grace_minutes !== undefined && { grace_minutes }),
      ...(break_minutes !== undefined && { break_minutes }),
      ...(half_day_time !== undefined && { half_day_time }),
      ...(absent_cutoff_time !== undefined && { absent_cutoff_time }),
      ...(overtime_start_time !== undefined && { overtime_start_time }),
      ...(status !== undefined && { status })
    });
    return successResponse(res, 'Shift updated successfully', shift);
  } catch (error) {
    next(error);
  }
};

const deleteShift = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shift = await Shift.findByPk(id, {
      include: [{ model: Employee, as: 'employees', attributes: ['id'] }]
    });
    if (!shift) return errorResponse(res, 'Shift not found', 404);

    if (shift.employees && shift.employees.length > 0) {
      return errorResponse(
        res,
        `Cannot delete shift '${shift.name}' because ${shift.employees.length} employee(s) are currently assigned to it. Please reassign those employees or set shift status to Inactive instead.`,
        400
      );
    }

    await shift.destroy();
    return successResponse(res, 'Shift deleted successfully');
  } catch (error) {
    next(error);
  }
};

const bulkImportShifts = async (req, res, next) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) {
      return errorResponse(res, 'No shift records provided for import', 400);
    }
    const created = [];
    for (const rec of records) {
      const name = rec.name || rec['Shift Name'] || rec['shift_name'] || rec['Shift'];
      const startTime = rec.start_time || rec['Start Time'] || rec['start_time'] || '09:00:00';
      const endTime = rec.end_time || rec['End Time'] || rec['end_time'] || '18:00:00';
      if (!name || !name.trim()) continue;

      const [shift] = await Shift.findOrCreate({
        where: { name: name.trim() },
        defaults: {
          type: rec.type || rec['Shift Type'] || 'General',
          start_time: startTime,
          end_time: endTime,
          grace_minutes: rec.grace_minutes || rec['Grace Minutes'] || 15,
          break_minutes: rec.break_minutes || rec['Break Minutes'] || 60,
          status: 'ACTIVE'
        }
      });
      created.push(shift);
    }
    return successResponse(res, `Successfully imported ${created.length} shifts`, { count: created.length, created });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllShifts,
  getShiftById,
  createShift,
  updateShift,
  deleteShift,
  bulkImportShifts
};
