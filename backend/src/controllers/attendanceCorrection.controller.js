const { AttendanceCorrection, Attendance, Employee } = require('../models');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Submit attendance correction request
 * Endpoint: POST /api/attendance-corrections
 */
const requestCorrection = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id || req.body.employee_id;
    if (!employeeId) {
      return errorResponse(res, 'Employee ID is required', 400);
    }
    const { attendance_date, requested_check_in, requested_check_out, reason, attendance_id } = req.body;

    if (!attendance_date || !reason) {
      return errorResponse(res, 'Attendance date and reason are required', 400);
    }

    const correction = await AttendanceCorrection.create({
      employee_id: employeeId,
      attendance_id: attendance_id || null,
      attendance_date,
      requested_check_in,
      requested_check_out,
      reason,
      status: 'PENDING'
    });

    return successResponse(res, 'Attendance correction request submitted successfully', correction, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get employee's own correction requests
 * Endpoint: GET /api/attendance-corrections/my
 */
const getMyCorrections = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id;
    if (!employeeId) {
      return errorResponse(res, 'No employee record associated with this account.', 404);
    }
    const corrections = await AttendanceCorrection.findAll({
      where: { employee_id: employeeId },
      order: [['created_at', 'DESC']]
    });

    return successResponse(res, 'My attendance corrections retrieved', corrections);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all correction requests (Admin/HR)
 * Endpoint: GET /api/attendance-corrections
 */
const getAllCorrections = async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = {};
    if (status) where.status = status;

    const corrections = await AttendanceCorrection.findAll({
      where,
      include: [
        { model: Employee, as: 'employee', attributes: ['id', 'first_name', 'last_name', 'employee_code', 'email'] }
      ],
      order: [['created_at', 'DESC']]
    });

    return successResponse(res, 'Attendance corrections retrieved', corrections);
  } catch (error) {
    next(error);
  }
};

/**
 * Approve attendance correction
 * Endpoint: PUT /api/attendance-corrections/:id/approve
 */
const approveCorrection = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { admin_remarks } = req.body;
    const correction = await AttendanceCorrection.findByPk(id);

    if (!correction) return errorResponse(res, 'Correction request not found', 404);
    if (correction.status !== 'PENDING') return errorResponse(res, 'Correction has already been reviewed', 400);

    correction.status = 'APPROVED';
    correction.reviewed_by = req.user?.id || null;
    correction.reviewed_at = new Date();
    correction.admin_remarks = admin_remarks || 'Approved by HR';
    await correction.save();

    // Update actual attendance record
    let attendance = null;
    if (correction.attendance_id) {
      attendance = await Attendance.findByPk(correction.attendance_id);
    } else {
      attendance = await Attendance.findOne({
        where: { employee_id: correction.employee_id, attendance_date: correction.attendance_date }
      });
    }

    if (attendance) {
      if (correction.requested_check_in) attendance.check_in = correction.requested_check_in;
      if (correction.requested_check_out) attendance.check_out = correction.requested_check_out;
      attendance.status = 'Present';
      attendance.remarks = `Corrected by Admin: ${correction.reason}`;
      await attendance.save();
    } else {
      await Attendance.create({
        employee_id: correction.employee_id,
        attendance_date: correction.attendance_date,
        check_in: correction.requested_check_in || null,
        check_out: correction.requested_check_out || null,
        working_hours: '8h 00m',
        status: 'Present',
        attendance_method: 'manual',
        remarks: `Manual Correction: ${correction.reason}`
      });
    }

    return successResponse(res, 'Attendance correction approved successfully', correction);
  } catch (error) {
    next(error);
  }
};

/**
 * Reject attendance correction
 * Endpoint: PUT /api/attendance-corrections/:id/reject
 */
const rejectCorrection = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { admin_remarks } = req.body;
    const correction = await AttendanceCorrection.findByPk(id);

    if (!correction) return errorResponse(res, 'Correction request not found', 404);
    if (correction.status !== 'PENDING') return errorResponse(res, 'Correction has already been reviewed', 400);

    correction.status = 'REJECTED';
    correction.reviewed_by = req.user?.id || null;
    correction.reviewed_at = new Date();
    correction.admin_remarks = admin_remarks || 'Rejected by HR';
    await correction.save();

    return successResponse(res, 'Attendance correction rejected', correction);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  requestCorrection,
  getMyCorrections,
  getAllCorrections,
  approveCorrection,
  rejectCorrection
};
