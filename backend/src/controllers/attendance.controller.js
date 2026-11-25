const { attendanceService, calculateDistanceMeters } = require('../services/attendanceService');
const { Branch, QRToken, RFIDCard, Employee, Attendance, AttendanceLog } = require('../models');
const permissionService = require('../services/permissionService');
const { successResponse, errorResponse } = require('../utils/response');

/**
 * Check-In API (Manual, QR, GPS, RFID)
 * Endpoint: POST /api/attendance/check-in
 */
const checkIn = async (req, res, next) => {
  try {
    let employeeId = req.user?.employee_id;
    if (req.body.employee_id && req.body.employee_id !== req.user?.employee_id) {
      const canOverride = await permissionService.hasPermission(req.user?.id, 'attendance.manual.override');
      if (canOverride) {
        employeeId = req.body.employee_id;
      } else {
        return errorResponse(res, 'Forbidden: You cannot punch attendance on behalf of another employee.', 403);
      }
    }
    if (!employeeId) {
      return errorResponse(res, 'Employee ID is required', 400);
    }
    const method = req.body.attendance_method || req.body.method || 'manual';
    const { latitude, longitude, accuracy, qr_token, rfid_card, pin, status, requested_status } = req.body;

    const result = await attendanceService.checkIn({
      employeeId,
      method,
      latitude,
      longitude,
      accuracy,
      qrToken: qr_token,
      rfidCard: rfid_card,
      pin,
      requestedStatus: status || requested_status,
      userAgent: req.headers['user-agent'] || 'Web Browser',
      userId: req.user?.id
    });

    return successResponse(res, `Check-in successful via ${method.toUpperCase()}! Marked as ${result.status}.`, result);
  } catch (error) {
    if (error.status) {
      return errorResponse(res, error.message, error.status);
    }
    next(error);
  }
};

/**
 * Check-Out API
 * Endpoint: POST /api/attendance/check-out
 */
const checkOut = async (req, res, next) => {
  try {
    let employeeId = req.user?.employee_id;
    if (req.body.employee_id && req.body.employee_id !== req.user?.employee_id) {
      const canOverride = await permissionService.hasPermission(req.user?.id, 'attendance.manual.override');
      if (canOverride) {
        employeeId = req.body.employee_id;
      } else {
        return errorResponse(res, 'Forbidden: You cannot punch attendance on behalf of another employee.', 403);
      }
    }
    if (!employeeId) {
      return errorResponse(res, 'Employee ID is required', 400);
    }
    const method = req.body.attendance_method || req.body.method || 'manual';
    const { latitude, longitude, accuracy, pin } = req.body;

    const result = await attendanceService.checkOut({
      employeeId,
      method,
      latitude,
      longitude,
      accuracy,
      pin,
      userAgent: req.headers['user-agent'] || 'Web Browser',
      userId: req.user?.id
    });

    return successResponse(res, `Check-out successful at ${result.time}! Working hours: ${result.working_hours}`, result);
  } catch (error) {
    if (error.status) {
      return errorResponse(res, error.message, error.status);
    }
    next(error);
  }
};

/**
 * Get My Attendance History
 * Endpoint: GET /api/attendance/my
 */
const getMyAttendance = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id;
    if (!employeeId) {
      return errorResponse(res, 'Employee record not found for this account', 404);
    }
    const history = await attendanceService.getEmployeeAttendanceHistory(employeeId, req.query);
    return successResponse(res, 'Attendance history retrieved successfully', history);
  } catch (error) {
    next(error);
  }
};

/**
 * Get Today's Attendance
 * Endpoint: GET /api/attendance/today
 */
const getTodayAttendance = async (req, res, next) => {
  try {
    const employeeId = req.user?.employee_id;
    if (!employeeId) {
      return errorResponse(res, 'Employee record not found for this account', 404);
    }
    const record = await attendanceService.getTodayAttendance(employeeId);
    return successResponse(res, "Today's attendance retrieved", record);
  } catch (error) {
    next(error);
  }
};

/**
 * QR Attendance & Verification
 * Endpoint: POST /api/attendance/qr & POST /api/attendance/qr/verify
 */
const punchQR = async (req, res, next) => {
  req.body.attendance_method = 'qr';
  return checkIn(req, res, next);
};

const verifyQR = async (req, res, next) => {
  try {
    const { qr_token, branch_id } = req.body;
    if (!qr_token) return errorResponse(res, 'QR token is required', 400);

    let lookupToken = String(qr_token).trim();
    try {
      const parsed = JSON.parse(lookupToken);
      if (parsed && parsed.token) lookupToken = String(parsed.token).trim();
    } catch (e) {}

    const now = new Date();
    const record = await QRToken.findOne({ where: { token: lookupToken, status: 'ACTIVE' } });
    if (!record || new Date(record.expires_at) <= now) {
      if (record) {
        record.status = 'EXPIRED';
        await record.save();
      }
      return errorResponse(res, 'QR Code is expired or invalid. Please scan an active 10-minute QR code.', 400);
    }

    return successResponse(res, 'QR Code verified successfully', {
      valid: true,
      branch_id: record.branch_id,
      expires_at: record.expires_at,
      remaining_seconds: Math.max(0, Math.round((new Date(record.expires_at) - now) / 1000))
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GPS Attendance & Verification
 * Endpoint: POST /api/attendance/gps & POST /api/attendance/gps/verify
 */
const punchGPS = async (req, res, next) => {
  req.body.attendance_method = 'gps';
  return checkIn(req, res, next);
};

const verifyGPS = async (req, res, next) => {
  try {
    const { latitude, longitude, branch_id } = req.body;
    if (!latitude || !longitude) return errorResponse(res, 'Coordinates required', 400);

    let branch = null;
    if (branch_id) {
      branch = await Branch.findByPk(branch_id);
    } else {
      branch = await Branch.findOne({ where: { status: 'ACTIVE' } });
    }
    if (!branch) return errorResponse(res, 'Branch not found', 404);

    const distance = calculateDistanceMeters(
      parseFloat(latitude),
      parseFloat(longitude),
      parseFloat(branch.latitude),
      parseFloat(branch.longitude)
    );
    const radius = branch.geofence_radius || 300;
    const isInside = distance <= radius;

    return successResponse(res, isInside ? 'Inside branch geofence' : 'Outside branch geofence', {
      isInside,
      distanceMeters: distance,
      allowedRadius: radius,
      branch: branch.name
    });
  } catch (error) {
    next(error);
  }
};

/**
 * RFID Attendance & Verification
 * Endpoint: POST /api/attendance/rfid & POST /api/attendance/rfid/verify
 */
const punchRFID = async (req, res, next) => {
  req.body.attendance_method = 'rfid';
  return checkIn(req, res, next);
};

const verifyRFID = async (req, res, next) => {
  try {
    const { card_uid } = req.body;
    if (!card_uid) return errorResponse(res, 'Card UID required', 400);

    const card = await RFIDCard.findOne({
      where: { card_uid, status: 'ACTIVE' },
      include: [{ model: Employee, as: 'employee' }]
    });

    if (!card) return errorResponse(res, 'RFID Card not registered or inactive', 404);

    return successResponse(res, 'RFID Card verified successfully', {
      valid: true,
      card_uid: card.card_uid,
      employee: card.employee
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  checkIn,
  checkOut,
  getMyAttendance,
  getTodayAttendance,
  punchQR,
  verifyQR,
  punchGPS,
  verifyGPS,
  punchRFID,
  verifyRFID
};
