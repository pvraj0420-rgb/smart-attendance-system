const cron = require('node-cron');
const holidayService = require('../services/holidayService');

/**
 * Automated Cron Job for Live Holiday Synchronization & Reminder Alerts
 */
const initHolidaySyncJob = () => {
  const cronOptions = { timezone: 'Asia/Kolkata' };

  // 1. Run at 00:05 AM IST every day: Auto-sync current & next calendar year
  cron.schedule('5 0 * * *', async () => {
    console.log(`[HolidayCronJob ${new Date().toLocaleTimeString()}]: Running daily automatic year synchronization...`);
    await holidayService.syncUpcomingYears();
  }, cronOptions);

  // 2. Run at 08:00 AM IST every day: Check for tomorrow's holidays and send reminders
  cron.schedule('0 8 * * *', async () => {
    console.log(`[HolidayCronJob ${new Date().toLocaleTimeString()}]: Checking for upcoming holiday reminders...`);
    await holidayService.sendHolidayReminderNotifications();
  }, cronOptions);

  // 3. Run initial synchronization on server startup
  setTimeout(async () => {
    try {
      console.log('🌱 [HolidaySyncJob]: Initializing startup synchronization of current & upcoming year holidays...');
      await holidayService.syncUpcomingYears();
      await holidayService.sendHolidayReminderNotifications();
    } catch (err) {
      console.warn('[HolidaySyncJob Startup]:', err.message);
    }
  }, 3000);

  console.log('📅 Holiday Sync & Reminder Scheduler initialized (Daily: 00:05 AM, 08:00 AM IST).');
};

module.exports = {
  initHolidaySyncJob
};
