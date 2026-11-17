const {
  Attendance,
  AttendanceLog,
  Employee,
  Department,
  AuditLog
} = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');
const qrcode = require('qrcode');

const getAllAttendance = async (req, res, next) => {
  try {
    const { date, status, department_id } = req.query;
    const where = {};
    if (date) where.attendance_date = date;
    if (status) where.status = status;

    const include = [
      {
        model: Employee,
        as: 'employee',
        include: [{ model: Department, as: 'department' }]
      }
    ];

    if (department_id) {
      include[0].where = { department_id };
    }

    const attendances = await Attendance.findAll({
      where,
      include,
      order: [['id', 'DESC']]
    });

    const formatted = attendances.map(att => ({
      id: att.id,
      employee_id: att.employee_id,
      employee_name: att.employee ? `${att.employee.first_name} ${att.employee.last_name}` : 'Unknown',
      employee_code: att.employee?.employee_code || 'N/A',
      avatar: att.employee?.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(att.employee?.first_name || 'E')}&background=2563eb&color=fff`,
      department: att.employee?.department?.name || 'General',
      date: att.attendance_date,
      check_in: att.check_in || '--',
      check_out: att.check_out || '--',
      working_hours: att.working_hours || '--',
      overtime_hours: att.overtime_hours || 0,
      status: att.status,
      attendance_method: att.attendance_method || 'QR_CODE',
      latitude: att.latitude,
      longitude: att.longitude,
      accuracy: att.accuracy,
      distance_from_office: att.distance_from_office,
      policy_applied: att.policy_applied,
      verification_status: att.verification_status || 'VERIFIED',
      remarks: att.remarks || ''
    }));

    return successResponse(res, 'Attendance records retrieved', formatted);
  } catch (error) {
    next(error);
  }
};

const manualPunchOverride = async (req, res, next) => {
  try {
    const {
      employee_id,
      attendance_date,
      check_in,
      check_out,
      status,
      remarks
    } = req.body;

    if (!employee_id || !attendance_date) {
      return errorResponse(res, 'Employee ID and attendance date are required', 400);
    }

    let record = await Attendance.findOne({
      where: { employee_id, attendance_date }
    });

    if (record) {
      await record.update({
        check_in: check_in || record.check_in,
        check_out: check_out || record.check_out,
        status: status || record.status,
        attendance_method: 'MANUAL',
        remarks: remarks || 'Manual adjustment by Admin/HR'
      });
    } else {
      record = await Attendance.create({
        employee_id,
        attendance_date,
        check_in: check_in || null,
        check_out: check_out || null,
        working_hours: check_in && check_out ? 'Calculated' : '--',
        status: status || 'Present',
        attendance_method: 'MANUAL',
        remarks: remarks || 'Manual creation by Admin/HR'
      });
    }

    // Log the override
    await AuditLog.create({
      user_id: req.user?.id || null,
      user_name: req.user?.name || 'Admin',
      action: 'MANUAL_ATTENDANCE_OVERRIDE',
      module: 'ATTENDANCE',
      description: `Manual attendance recorded for Employee #${employee_id} on ${attendance_date} (Status: ${record.status})`
    });

    return successResponse(res, 'Attendance updated manually', record);
  } catch (error) {
    next(error);
  }
};

const generateQRCodeToken = async (req, res, next) => {
  try {
    let branch_id = req.query.branch_id;
    if (!branch_id) {
      const b = await Branch.findOne({ where: { status: 'ACTIVE' } });
      branch_id = b ? b.id : 1;
    }
    const timestamp = Date.now();
    const tokenPayload = JSON.stringify({
      company: 'Smart HRM',
      branch_id: parseInt(branch_id, 10),
      timestamp,
      validUntil: timestamp + 5 * 60 * 1000 // 5 minutes validity
    });

    const qrDataUrl = await qrcode.toDataURL(tokenPayload);

    return successResponse(res, 'Dynamic QR code token generated', {
      qrDataUrl,
      tokenPayload,
      validMinutes: 5
    });
  } catch (error) {
    next(error);
  }
};

const getAttendanceLogs = async (req, res, next) => {
  try {
    const logs = await AttendanceLog.findAll({
      include: [{ model: Employee, as: 'employee' }],
      order: [['id', 'DESC']],
      limit: 100
    });

    return successResponse(res, 'Attendance audit logs retrieved', logs);
  } catch (error) {
    next(error);
  }
};

const updateAttendance = async (req, res, next) => {
  try {
    const { id } = req.params;
    const att = await Attendance.findByPk(id);
    if (!att) {
      return errorResponse(res, 'Attendance record not found', 404);
    }

    const { check_in, check_out, status, remarks, working_hours } = req.body;
    await att.update({
      check_in: check_in !== undefined ? check_in : att.check_in,
      check_out: check_out !== undefined ? check_out : att.check_out,
      status: status !== undefined ? status : att.status,
      remarks: remarks !== undefined ? remarks : att.remarks,
      working_hours: working_hours !== undefined ? working_hours : att.working_hours
    });

    if (AuditLog) {
      await AuditLog.create({
        user_id: req.user?.id || 1,
        action: 'UPDATE_ATTENDANCE',
        table_name: 'attendances',
        description: `Updated attendance record ID ${id} for employee ${att.employee_id}`,
        ip_address: req.ip || '127.0.0.1'
      }).catch(err => console.error('AuditLog error:', err));
    }

    return successResponse(res, 'Attendance record updated successfully', att);
  } catch (error) {
    next(error);
  }
};

const deleteAttendance = async (req, res, next) => {
  try {
    const { id } = req.params;
    const att = await Attendance.findByPk(id);
    if (!att) {
      return errorResponse(res, 'Attendance record not found', 404);
    }

    await att.destroy();

    if (AuditLog) {
      await AuditLog.create({
        user_id: req.user?.id || 1,
        action: 'DELETE_ATTENDANCE',
        table_name: 'attendances',
        description: `Deleted attendance record ID ${id}`,
        ip_address: req.ip || '127.0.0.1'
      }).catch(err => console.error('AuditLog error:', err));
    }

    return successResponse(res, 'Attendance record deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllAttendance,
  manualPunchOverride,
  generateQRCodeToken,
  getAttendanceLogs,
  updateAttendance,
  deleteAttendance
};
