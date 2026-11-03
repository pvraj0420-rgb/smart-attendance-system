const cron = require('node-cron');
const { Attendance, Employee, Shift, Setting, Notification, AuditLog } = require('../models');
const holidayService = require('../services/holidayService');
const { initHolidaySyncJob } = require('./holidaySyncJob');

// Scheduler tasks
const markLateArrivals = async () => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // Check if today is an official holiday
    const isHoliday = await holidayService.isHoliday(today);
    if (isHoliday) {
      console.log(`[Scheduler ${new Date().toLocaleTimeString()}]: Today (${today}) is an Official Public Holiday. Skipping Late Marking.`);
      return { status: 'HOLIDAY_SKIPPED' };
    }

    console.log(`[Scheduler ${new Date().toLocaleTimeString()}] Running Auto Late Marking for ${today}...`);
    
    const defaultGraceSetting = await Setting.findOne({ where: { setting_key: 'grace_period' } });
    const defaultGraceMins = parseInt(defaultGraceSetting?.setting_value, 10) || 15;

    const attendances = await Attendance.findAll({
      where: { attendance_date: today, status: 'Present' },
      include: [
        {
          model: Employee,
          as: 'employee',
          include: [{ model: Shift, as: 'shift' }]
        }
      ]
    });

    let updated = 0;
    for (const att of attendances) {
      if (!att.check_in) continue;
      const shift = att.employee?.shift;
      const startTime = shift?.start_time || '09:00:00';
      const graceMins = shift?.grace_minutes ?? defaultGraceMins;
      const cutoffTime = shift?.absent_cutoff_time || '10:00:00';

      const [sH, sM, sS] = startTime.split(':').map(Number);
      const graceDate = new Date(1970, 0, 1, sH || 9, (sM || 0) + graceMins, sS || 0);
      const lateThreshold = graceDate.toTimeString().split(' ')[0];

      if (att.check_in > lateThreshold && att.check_in <= cutoffTime) {
        att.status = 'Late';
        await att.save();
        updated++;
      }
    }
    console.log(`[Scheduler] Marked ${updated} employees as Late.`);
    return { status: 'SUCCESS', updated };
  } catch (error) {
    console.error('[Scheduler Error] markLateArrivals:', error);
  }
};

const markCutoffAbsents = async () => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Priority Check 1: Is today an official public or company holiday?
    const isHoliday = await holidayService.isHoliday(today);
    if (isHoliday) {
      console.log(`[Scheduler ${new Date().toLocaleTimeString()}]: Today (${today}) is an Official Holiday. Skipping Cut-off Absent Marking.`);
      return { status: 'HOLIDAY_SKIPPED' };
    }

    // Priority Check 2: Weekly Off (Sunday)
    const dayOfWeek = new Date().getDay();
    if (dayOfWeek === 0) {
      console.log(`[Scheduler ${new Date().toLocaleTimeString()}]: Today is Sunday (Weekly Off). Skipping Cut-off Absent Marking.`);
      return { status: 'WEEKLY_OFF_SKIPPED' };
    }

    console.log(`[Scheduler ${new Date().toLocaleTimeString()}] Running Cut-Off Absent Marking for ${today}...`);
    const allEmployees = await Employee.findAll({ where: { status: 'ACTIVE' } });
    let markedAbsent = 0;

    for (const emp of allEmployees) {
      const existing = await Attendance.findOne({ where: { employee_id: emp.id, attendance_date: today } });
      if (!existing) {
        await Attendance.create({
          employee_id: emp.id,
          attendance_date: today,
          status: 'Absent',
          attendance_method: 'MANUAL',
          remarks: 'Auto-marked absent by system cut-off scheduler at 10:00 AM'
        });
        markedAbsent++;
      }
    }
    console.log(`[Scheduler] Marked ${markedAbsent} unpunched employees as Absent.`);
    return { status: 'SUCCESS', markedAbsent };
  } catch (error) {
    console.error('[Scheduler Error] markCutoffAbsents:', error);
  }
};

const calculateOvertimeAndHours = async () => {
  try {
    const today = new Date().toISOString().split('T')[0];
    console.log(`[Scheduler ${new Date().toLocaleTimeString()}] Calculating Working Hours & Overtime...`);
    const records = await Attendance.findAll({ where: { attendance_date: today } });
    let processed = 0;

    for (const att of records) {
      if (att.check_in && att.check_out && att.check_out !== '--') {
        // Compute hours
        const inParts = att.check_in.split(':');
        const outParts = att.check_out.split(':');
        const inMins = parseInt(inParts[0]) * 60 + parseInt(inParts[1]);
        const outMins = parseInt(outParts[0]) * 60 + parseInt(outParts[1]);
        const diffMins = Math.max(0, outMins - inMins - 60); // minus 60 mins lunch
        const hours = (diffMins / 60).toFixed(1);

        att.working_hours = `${Math.floor(diffMins / 60)}h ${diffMins % 60}m`;
        if (parseFloat(hours) > 8.0) {
          att.overtime_hours = (parseFloat(hours) - 8.0).toFixed(1);
        }
        await att.save();
        processed++;
      }
    }
    console.log(`[Scheduler] Calculated hours for ${processed} records.`);
    return { status: 'SUCCESS', processed };
  } catch (error) {
    console.error('[Scheduler Error] calculateOvertimeAndHours:', error);
  }
};

const initScheduler = () => {
  const cronOptions = { timezone: 'Asia/Kolkata' };

  // 1. Initialize Automatic Holiday Sync & Reminder Scheduler
  initHolidaySyncJob();

  // 2. At 09:15 AM IST: Mark Late
  cron.schedule('15 9 * * *', () => {
    markLateArrivals();
  }, cronOptions);

  // 3. At 10:00 AM IST: Cut-off Absent
  cron.schedule('0 10 * * *', () => {
    markCutoffAbsents();
  }, cronOptions);

  // 4. At 06:00 PM IST: Overtime & Working Hours
  cron.schedule('0 18 * * *', () => {
    calculateOvertimeAndHours();
  }, cronOptions);

  console.log('⏰ Attendance Scheduler Jobs initialized for IST (Asia/Kolkata) (Cron: 09:15 AM, 10:00 AM, 06:00 PM IST).');
};

module.exports = {
  initScheduler,
  markLateArrivals,
  markCutoffAbsents,
  calculateOvertimeAndHours
};
