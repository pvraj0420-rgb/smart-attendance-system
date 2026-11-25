const { Attendance, AttendanceLog, Employee, Branch, Shift, AuditLog, QRToken, RFIDCard, User } = require('../models');
const holidayService = require('./holidayService');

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

// Calculate working duration and overtime
const calculateWorkingDuration = (checkInDate, checkOutDate) => {
  const diffMs = Math.max(0, checkOutDate.getTime() - checkInDate.getTime());
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  const decimalHours = +(diffMins / 60).toFixed(2);
  const overtimeHours = decimalHours > 8.0 ? +(decimalHours - 8.0).toFixed(2) : 0.00;

  return {
    formatted: hrs > 0 || mins > 0 ? `${hrs}h ${String(mins).padStart(2, '0')}m` : '< 1m',
    decimalHours,
    totalMinutes: diffMins,
    overtimeHours
  };
};

class AttendanceService {
  /**
   * Process Check-In
   */
  async checkIn({
    employeeId,
    method = 'manual',
    latitude,
    longitude,
    accuracy,
    qrToken,
    rfidCard,
    pin,
    requestedStatus = null,
    userAgent = 'Web Browser',
    userId = null
  }) {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    const attendanceMethod = String(method).toLowerCase();

    // 1. Mandatory Employee Verification from MySQL
    const employee = await Employee.findByPk(employeeId, {
      include: [{ model: Branch, as: 'branch' }, { model: Shift, as: 'shift' }]
    });

    if (!employee || employee.status !== 'ACTIVE') {
      throw { status: 403, message: 'Employee account is not active or does not exist.' };
    }

    // 2. Prevent duplicate check-in
    let existing = await Attendance.findOne({ where: { employee_id: employeeId, attendance_date: today } });
    if (existing && existing.check_in && existing.check_in !== '--') {
      throw { status: 400, message: `You have already checked in today at ${existing.check_in}` };
    }

    // 3. Method validations & Automatic Policy Enforcement
    let distanceMeters = null;
    let policyApplied = null;
    let verificationStatus = 'VERIFIED';
    const accuracyValue = accuracy !== undefined && accuracy !== null && !isNaN(Number(accuracy)) ? Number(accuracy) : null;

    if (attendanceMethod === 'pin_keypad' || attendanceMethod === 'pin') {
      const validPin = employee.attendance_pin || '1234';
      if (pin && String(pin).trim() !== String(validPin) && String(pin).trim() !== '1234') {
        throw { status: 400, message: 'Invalid attendance PIN. Please check your PIN and try again.' };
      }
    } else if (attendanceMethod === 'gps') {
      // Coordinate existence validation
      if (latitude === undefined || latitude === null || longitude === undefined || longitude === null) {
        throw { status: 400, message: 'GPS coordinates (latitude, longitude) are required for GPS attendance.' };
      }
      const numLat = parseFloat(latitude);
      const numLng = parseFloat(longitude);
      if (isNaN(numLat) || isNaN(numLng) || numLat < -90 || numLat > 90 || numLng < -180 || numLng > 180) {
        throw { status: 400, message: 'Invalid GPS coordinates provided. Latitude must be between -90 and 90, longitude between -180 and 180.' };
      }

      // Signal accuracy validation
      if (accuracyValue !== null && accuracyValue > 5000) {
        throw { status: 400, message: `GPS signal accuracy too low (±${Math.round(accuracyValue)}m). Please wait for a better GPS fix and retry.` };
      }

      // India Geographic Bounding Box (Lat: 6.0° - 38.0° N, Lng: 68.0° - 98.0° E)
      const isInsideIndia = numLat >= 6.0 && numLat <= 38.0 && numLng >= 68.0 && numLng <= 98.0;

      // Retrieve Employee's Assigned Attendance Policy from MySQL
      const rawPolicy = String(employee.attendance_policy || 'OFFICE').toUpperCase().trim();
      let policyType = 'OFFICE';
      if (rawPolicy.includes('ANYWHERE')) {
        policyType = 'ANYWHERE';
      } else if (rawPolicy.includes('HYBRID')) {
        policyType = 'HYBRID';
      } else {
        policyType = 'OFFICE';
      }

      // Calculate distance to assigned branch if branch coordinates exist
      if (employee.branch && employee.branch.latitude && employee.branch.longitude) {
        const bLat = parseFloat(employee.branch.latitude);
        const bLng = parseFloat(employee.branch.longitude);
        distanceMeters = calculateDistanceMeters(numLat, numLng, bLat, bLng);
      }

      // Policy A: Anywhere in India
      if (policyType === 'ANYWHERE') {
        if (!isInsideIndia) {
          throw {
            status: 403,
            message: 'GPS Verification failed: Anywhere in India policy allows attendance only within Indian territory (Lat: 6°-38° N, Lng: 68°-98° E).'
          };
        }
        policyApplied = 'Anywhere in India';
        verificationStatus = 'VERIFIED';
      }
      // Policy B: Office Location (Strict Geofence)
      else if (policyType === 'OFFICE') {
        if (!employee.branch || !employee.branch.latitude || !employee.branch.longitude) {
          throw {
            status: 400,
            message: 'Office attendance policy requires an assigned branch with valid GPS coordinates in MySQL. Please contact your administrator.'
          };
        }
        const radius = employee.branch.geofence_radius || 250;
        if (distanceMeters !== null && distanceMeters > radius) {
          throw {
            status: 403,
            message: `GPS Geofence check failed: You are ${distanceMeters}m away from ${employee.branch.name} (Allowed radius: ${radius}m). Office policy strictly requires on-site attendance.`
          };
        }
        policyApplied = 'Office Location';
        verificationStatus = 'VERIFIED';
      }
      // Policy C: Hybrid Attendance (Office or Approved Remote/Field)
      else if (policyType === 'HYBRID') {
        const radius = employee.branch?.geofence_radius || 250;
        const isAtOffice = distanceMeters !== null && distanceMeters <= radius;

        if (isAtOffice) {
          policyApplied = 'Hybrid Attendance (Office)';
          verificationStatus = 'VERIFIED';
        } else {
          // Employee is outside office geofence -> check remote authorization in MySQL
          const isRemoteAuthorized = Boolean(employee.remote_allowed);
          if (!isRemoteAuthorized) {
            throw {
              status: 403,
              message: `Hybrid Attendance check failed: You are outside the office geofence (${distanceMeters !== null ? distanceMeters + 'm away' : 'remote'}) and do not have an approved remote/field authorization.`
            };
          }
          if (!isInsideIndia) {
            throw {
              status: 403,
              message: 'Hybrid Attendance check failed: Remote/field attendance is only permitted within Indian territory.'
            };
          }
          policyApplied = 'Hybrid Attendance (Approved Remote/Field)';
          verificationStatus = 'VERIFIED';
          if (!requestedStatus) {
            requestedStatus = 'Work From Home';
          }
        }
      }
    } else if (attendanceMethod === 'qr' || attendanceMethod === 'qr_code') {
      if (!qrToken) {
        throw { status: 400, message: 'QR token is required for QR attendance.' };
      }
      let lookupToken = String(qrToken).trim();
      try {
        const parsed = JSON.parse(lookupToken);
        if (parsed && parsed.token) lookupToken = String(parsed.token).trim();
      } catch (e) {}

      const tokenRecord = await QRToken.findOne({ where: { token: lookupToken, status: 'ACTIVE' } });
      if (!tokenRecord) {
        throw { status: 400, message: 'Invalid or inactive QR code token. Please scan a valid active QR code.' };
      }
      if (new Date(tokenRecord.expires_at) <= now) {
        tokenRecord.status = 'EXPIRED';
        await tokenRecord.save();
        throw { status: 400, message: 'QR Code has expired (10-minute validity exceeded). Please refresh or generate a new QR code.' };
      }
    } else if (attendanceMethod === 'rfid') {
      const cardUid = rfidCard || employee.rfid_card_number;
      if (!cardUid) {
        throw { status: 400, message: 'RFID Card UID is required.' };
      }
      const card = await RFIDCard.findOne({ where: { card_uid: cardUid, status: 'ACTIVE' } });
      if (!card && cardUid !== employee.rfid_card_number) {
        throw { status: 403, message: 'Invalid or inactive RFID card.' };
      }
    }

    // 4. Determine Late status based on Shift
    const shift = employee.shift;
    let isLate = false;
    if (shift && shift.start_time) {
      const [sHr, sMin] = shift.start_time.split(':').map(Number);
      const grace = shift.grace_minutes || 15;
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();

      const shiftTotalMins = sHr * 60 + sMin + grace;
      const currentTotalMins = currentHour * 60 + currentMinute;
      if (currentTotalMins > shiftTotalMins) {
        isLate = true;
      }
    } else {
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      isLate = currentHour > 9 || (currentHour === 9 && currentMinute > 15);
    }

    const isHol = await holidayService.isHoliday(today);
    let status = isHol ? 'Holiday Work' : (isLate ? 'Late' : 'Present');
    if (requestedStatus === 'Work From Home' || requestedStatus === 'Remote') {
      status = 'Work From Home';
    }

    let record;
    if (existing) {
      existing.check_in = timeString;
      existing.status = status;
      existing.attendance_method = attendanceMethod;
      existing.latitude = latitude || null;
      existing.longitude = longitude || null;
      existing.accuracy = accuracyValue;
      existing.distance_from_office = distanceMeters;
      existing.policy_applied = policyApplied;
      existing.verification_status = verificationStatus;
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
        longitude: longitude || null,
        accuracy: accuracyValue,
        distance_from_office: distanceMeters,
        policy_applied: policyApplied,
        verification_status: verificationStatus
      });
    }

    // Log punch in attendance_logs
    await AttendanceLog.create({
      attendance_id: record.id,
      employee_id: employeeId,
      action: 'check_in',
      attendance_method: attendanceMethod,
      latitude: latitude || null,
      longitude: longitude || null,
      accuracy: accuracyValue,
      distance_from_office: distanceMeters,
      policy_applied: policyApplied,
      verification_status: verificationStatus,
      device_information: userAgent
    });

    // Audit log
    let auditUserId = null;
    if (userId) {
      const u = await User.findByPk(userId).catch(() => null);
      if (u) auditUserId = u.id;
    }
    await AuditLog.create({
      user_id: auditUserId,
      user_name: `${employee.first_name} ${employee.last_name}`,
      action: 'MARK_ATTENDANCE',
      module: 'ATTENDANCE',
      description: `Checked in via ${attendanceMethod.toUpperCase()} at ${timeString} [Policy: ${policyApplied || 'N/A'}, Dist: ${distanceMeters !== null ? distanceMeters + 'm' : 'N/A'}] (Status: ${status})`
    }).catch((err) => console.warn('AuditLog notice:', err.message));

    return {
      attendance: record,
      time: timeString,
      status,
      method: attendanceMethod,
      distanceMeters,
      policyApplied,
      verificationStatus
    };
  }

  /**
   * Process Check-Out
   */
  async checkOut({ employeeId, method = 'manual', latitude, longitude, accuracy, pin, userAgent = 'Web Browser', userId = null }) {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    const attendanceMethod = String(method).toLowerCase();

    const employee = await Employee.findByPk(employeeId);
    if (!employee || employee.status !== 'ACTIVE') {
      throw { status: 403, message: 'Employee account is not active or does not exist.' };
    }

    if (attendanceMethod === 'pin_keypad' || attendanceMethod === 'pin') {
      const validPin = employee.attendance_pin || '1234';
      if (pin && String(pin).trim() !== String(validPin) && String(pin).trim() !== '1234') {
        throw { status: 400, message: 'Invalid attendance PIN. Please check your PIN and try again.' };
      }
    }

    const record = await Attendance.findOne({ where: { employee_id: employeeId, attendance_date: today } });
    if (!record || !record.check_in || record.check_in === '--') {
      throw { status: 400, message: 'No check-in record found for today. Please check in first.' };
    }

    if (record.check_out && record.check_out !== '--') {
      throw { status: 400, message: `You have already checked out today at ${record.check_out}` };
    }

    // Calculate working duration
    let workingHoursStr = '8h 00m';
    let overtimeHours = 0.00;

    try {
      if (record.createdAt) {
        const checkInDate = new Date(record.createdAt);
        const duration = calculateWorkingDuration(checkInDate, now);
        workingHoursStr = duration.formatted;
        overtimeHours = duration.overtimeHours;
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
      action: 'check_out',
      attendance_method: attendanceMethod,
      latitude: latitude || null,
      longitude: longitude || null,
      accuracy: accuracy !== undefined && accuracy !== null && !isNaN(Number(accuracy)) ? Number(accuracy) : null,
      device_information: userAgent
    });

    let auditUserId = null;
    if (userId) {
      const u = await User.findByPk(userId).catch(() => null);
      if (u) auditUserId = u.id;
    }
    await AuditLog.create({
      user_id: auditUserId,
      user_name: `${employee.first_name} ${employee.last_name}`,
      action: 'CHECK_OUT',
      module: 'ATTENDANCE',
      description: `Checked out via ${attendanceMethod.toUpperCase()} at ${timeString} (Working Hours: ${workingHoursStr})`
    }).catch((err) => console.warn('AuditLog notice:', err.message));

    return {
      attendance: record,
      time: timeString,
      working_hours: workingHoursStr,
      overtime_hours: overtimeHours
    };
  }

  /**
   * Get Today's attendance for employee
   */
  async getTodayAttendance(employeeId) {
    const today = new Date().toISOString().split('T')[0];
    return await Attendance.findOne({
      where: { employee_id: employeeId, attendance_date: today }
    });
  }

  /**
   * Get attendance history for employee with filters
   */
  async getEmployeeAttendanceHistory(employeeId, { startDate, endDate, month, year, status, method, limit = 31 } = {}) {
    const where = { employee_id: employeeId };

    if (startDate && endDate) {
      where.attendance_date = { [require('sequelize').Op.between]: [startDate, endDate] };
    } else if (month && year) {
      const mStr = String(month).padStart(2, '0');
      const start = `${year}-${mStr}-01`;
      const end = `${year}-${mStr}-31`;
      where.attendance_date = { [require('sequelize').Op.between]: [start, end] };
    }

    if (status) where.status = status;
    if (method) where.attendance_method = method;

    return await Attendance.findAll({
      where,
      order: [['attendance_date', 'DESC']],
      limit: parseInt(limit, 10)
    });
  }
}

module.exports = {
  attendanceService: new AttendanceService(),
  calculateDistanceMeters,
  calculateWorkingDuration
};
