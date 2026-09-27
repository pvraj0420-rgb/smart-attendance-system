const { Attendance, AttendanceLog, Employee, Branch, Shift, AuditLog } = require('../../models');
const { successResponse, errorResponse } = require('../../utils/response');

// Haversine formula to compute distance in meters between two GPS coordinates
const calculateDistanceMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
};

// Helper to format working duration between two Date objects or time strings
const calculateWorkingDuration = (checkInDate, checkOutDate) => {
  const diffMs = Math.max(0, checkOutDate.getTime() - checkInDate.getTime());
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return {
    formatted: hrs > 0 || mins > 0 ? `${hrs}h ${String(mins).padStart(2, '0')}m` : '< 1m',
    decimalHours: +(diffMins / 60).toFixed(2),
    totalMinutes: diffMins
  };
};

const checkIn = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id;
    if (!employeeId) {
      return errorResponse(res, 'No employee record associated with this account.', 404);
    }
    const rawMethod = req.body.attendance_method || req.body.method || 'MANUAL';
    const attendanceMethod = String(rawMethod).toUpperCase().replace(/-/g, '_');
    const { latitude, longitude, qr_token, rfid_card } = req.body;
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

    // 1. Check if employee is active
    const emp = await Employee.findByPk(employeeId, {
      include: [{ model: Branch, as: 'branch' }, { model: Shift, as: 'shift' }]
    });

    if (!emp || emp.status !== 'ACTIVE') {
      return errorResponse(res, 'Employee account is not active or does not exist.', 403);
    }

    // 2. Check if already checked in today
    let existing = await Attendance.findOne({ where: { employee_id: employeeId, attendance_date: today } });
    if (existing && existing.check_in && existing.check_in !== '--') {
      return errorResponse(res, `You have already checked in today at ${existing.check_in}`, 400);
    }

    // 3. Validation for specific methods
    let distanceMeters = 0;
    if (attendanceMethod === 'GPS' && latitude && longitude && emp?.branch) {
      const bLat = parseFloat(emp.branch.latitude);
      const bLng = parseFloat(emp.branch.longitude);
      const radius = emp.branch.geofence_radius || 300;
      distanceMeters = calculateDistanceMeters(latitude, longitude, bLat, bLng);

      if (distanceMeters > radius) {
        return errorResponse(res, `GPS Geofence check failed: You are ${distanceMeters}m away from ${emp.branch.name} (Allowed radius: ${radius}m).`, 403);
      }
    }

    if (attendanceMethod === 'QR_CODE' && qr_token) {
      try {
        const parsed = JSON.parse(qr_token);
        if (parsed.validUntil && parsed.validUntil < Date.now()) {
          return errorResponse(res, 'QR Code has expired. Please scan a refreshed QR code.', 400);
        }
      } catch (e) {
        // Accept string tokens
      }
    }

    // 4. Determine Late status dynamically based on employee assigned shift
    let graceMinutes = emp.shift?.grace_minutes || 15;
    let shiftStartHour = 9;
    let shiftStartMin = 0;
    if (emp.shift?.start_time) {
      const parts = String(emp.shift.start_time).split(':');
      shiftStartHour = parseInt(parts[0], 10) || 9;
      shiftStartMin = parseInt(parts[1], 10) || 0;
    }

    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTotalMins = (currentHour * 60) + currentMinute;
    const shiftTotalMinsWithGrace = (shiftStartHour * 60) + shiftStartMin + graceMinutes;
    const isLate = currentTotalMins > shiftTotalMinsWithGrace;
    const status = isLate ? 'Late' : 'Present';

    let record;
    if (existing) {
      existing.check_in = timeString;
      existing.status = status;
      existing.attendance_method = attendanceMethod;
      existing.latitude = latitude || null;
      existing.longitude = longitude || null;
      existing.working_hours = 'In Progress';
      await existing.save();
      record = existing;
    } else {
      record = await Attendance.create({
        employee_id: employeeId,
        attendance_date: today,
        check_in: timeString,
        check_out: '--',
        working_hours: 'In Progress',
        status,
        attendance_method: attendanceMethod,
        latitude: latitude || null,
        longitude: longitude || null
      });
    }

    // Log the punch
    await AttendanceLog.create({
      attendance_id: record.id,
      employee_id: employeeId,
      action: 'CHECK_IN',
      attendance_method: attendanceMethod,
      latitude: latitude || null,
      longitude: longitude || null,
      device_information: req.headers['user-agent'] || 'Web Browser'
    });

    await AuditLog.create({
      user_id: req.user?.id || null,
      user_name: req.user?.name || `${emp.first_name} ${emp.last_name}`,
      action: 'MARK_ATTENDANCE',
      module: 'ATTENDANCE',
      description: `Checked in via ${attendanceMethod} at ${timeString} (Status: ${status})`
    });

    return successResponse(res, `Check-in successful via ${attendanceMethod}! Marked as ${status}.`, {
      attendance: record,
      time: timeString,
      status,
      method: attendanceMethod,
      distanceMeters
    });
  } catch (error) {
    next(error);
  }
};

const checkOut = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id;
    if (!employeeId) {
      return errorResponse(res, 'No employee record associated with this account.', 404);
    }
    const rawMethod = req.body.attendance_method || req.body.method || 'MANUAL';
    const attendanceMethod = String(rawMethod).toUpperCase().replace(/-/g, '_');
    const { latitude, longitude } = req.body;
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

    // 1. Check if employee is active
    const emp = await Employee.findByPk(employeeId, {
      include: [{ model: Shift, as: 'shift' }]
    });

    if (!emp || emp.status !== 'ACTIVE') {
      return errorResponse(res, 'Employee account is not active or does not exist.', 403);
    }

    // 2. Validate existing record and check-in
    const record = await Attendance.findOne({ where: { employee_id: employeeId, attendance_date: today } });
    if (!record || !record.check_in || record.check_in === '--') {
      return errorResponse(res, 'No check-in record found for today. Please check in first.', 400);
    }

    // 3. Prevent duplicate checkout
    if (record.check_out && record.check_out !== '--') {
      return errorResponse(res, `You have already checked out today at ${record.check_out}`, 400);
    }

    // 4. Calculate working duration
    let workingHoursStr = '8h 00m';
    let overtimeHours = 0.00;
    try {
      if (record.createdAt) {
        const checkInDate = new Date(record.createdAt);
        const duration = calculateWorkingDuration(checkInDate, now);
        workingHoursStr = duration.formatted;
        if (duration.decimalHours > 8.0) {
          overtimeHours = +(duration.decimalHours - 8.0).toFixed(2);
        }
      }
    } catch (e) {
      workingHoursStr = '8h 00m';
    }

    record.check_out = timeString;
    record.working_hours = workingHoursStr;
    record.overtime_hours = overtimeHours;
    await record.save();

    await AttendanceLog.create({
      attendance_id: record.id,
      employee_id: employeeId,
      action: 'CHECK_OUT',
      attendance_method: attendanceMethod,
      latitude: latitude || null,
      longitude: longitude || null,
      device_information: req.headers['user-agent'] || 'Web Browser'
    });

    await AuditLog.create({
      user_id: req.user?.id || null,
      user_name: req.user?.name || `${emp.first_name} ${emp.last_name}`,
      action: 'CHECK_OUT',
      module: 'ATTENDANCE',
      description: `Checked out via ${attendanceMethod} at ${timeString} (Working Hours: ${workingHoursStr})`
    });

    return successResponse(res, `Check-out successful at ${timeString}! Working hours: ${workingHoursStr}`, {
      attendance: record,
      time: timeString,
      working_hours: workingHoursStr,
      overtime_hours: overtimeHours
    });
  } catch (error) {
    next(error);
  }
};

const getMyAttendanceHistory = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id;
    if (!employeeId) {
      return errorResponse(res, 'No employee record associated with this account.', 404);
    }
    const records = await Attendance.findAll({
      where: { employee_id: employeeId },
      order: [['attendance_date', 'DESC']],
      limit: 31
    });

    return successResponse(res, 'Attendance history retrieved', records);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkIn,
  checkOut,
  getMyAttendanceHistory
};
