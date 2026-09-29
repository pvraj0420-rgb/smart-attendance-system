const { Holiday, Setting, User, Employee, Notification } = require('../models');
const { Op } = require('sequelize');
const providerAdapter = require('./holidayProviders/providerAdapter');

class HolidayService {
  /**
   * Get configured Country, Region, and Calendar type from database settings or environment variables
   */
  async getConfiguredLocation() {
    try {
      const [countrySetting, regionSetting, calSetting] = await Promise.all([
        Setting.findOne({ where: { setting_key: 'holiday_country' } }),
        Setting.findOne({ where: { setting_key: 'holiday_region' } }),
        Setting.findOne({ where: { setting_key: 'holiday_calendar' } })
      ]);

      const country = countrySetting?.setting_value || process.env.HOLIDAY_COUNTRY || 'IN';
      const region = regionSetting?.setting_value || process.env.HOLIDAY_REGION || 'GJ';
      const calendarType = calSetting?.setting_value || 'public';

      return {
        country: String(country).toUpperCase(),
        region: String(region).toUpperCase(),
        calendarType
      };
    } catch (err) {
      return {
        country: (process.env.HOLIDAY_COUNTRY || 'IN').toUpperCase(),
        region: (process.env.HOLIDAY_REGION || 'GJ').toUpperCase(),
        calendarType: 'public'
      };
    }
  }

  /**
   * Fetch holidays for a given year.
   * Checks database cache first; if missing or forced, synchronizes from external provider.
   */
  async getHolidaysForYear(targetYear = new Date().getFullYear(), options = {}) {
    const year = parseInt(targetYear, 10) || new Date().getFullYear();
    const config = await this.getConfiguredLocation();
    const country = (options.country || config.country).toUpperCase();
    const region = (options.region || config.region).toUpperCase();
    const forceSync = Boolean(options.forceSync);

    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;

    // 1. Check if we already have synchronized provider holidays cached in MySQL for this year & region
    const existingCount = await Holiday.count({
      where: {
        holiday_date: {
          [Op.between]: [startDate, endDate]
        },
        country,
        calendar_region: region,
        status: 'ACTIVE'
      }
    });

    // 2. If no data is available or sync explicitly requested, synchronize from live provider
    if (existingCount === 0 || forceSync) {
      await this.synchronizeCalendarHolidays(year, country, region);
    }

    // 3. Retrieve all active holidays (both synchronized public holidays + custom company holidays)
    const holidays = await Holiday.findAll({
      where: {
        holiday_date: {
          [Op.between]: [startDate, endDate]
        },
        [Op.or]: [
          { country, calendar_region: region },
          { is_custom: true } // Always include company custom holidays
        ],
        status: 'ACTIVE'
      },
      order: [['holiday_date', 'ASC']]
    });

    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

    return holidays.map((h) => {
      const d = new Date(h.holiday_date);
      const dayName = isNaN(d.getTime()) ? (h.day_name || '') : daysOfWeek[d.getDay()];
      const dayNum = isNaN(d.getTime()) ? (h.day || '') : String(d.getDate()).padStart(2, '0');
      const monthShort = isNaN(d.getTime()) ? (h.month || '') : months[d.getMonth()];

      return {
        id: h.id,
        name: h.name,
        date: h.holiday_date,
        holiday_date: h.holiday_date,
        day: h.day || dayNum,
        day_name: h.day_name || dayName,
        month: h.month || monthShort,
        description: h.description,
        type: h.type || 'Public Holiday',
        source: h.source || 'calendar_provider',
        country: h.country || country,
        region: h.calendar_region || region,
        calendar_region: h.calendar_region || region,
        is_optional: Boolean(h.is_optional),
        is_custom: Boolean(h.is_custom),
        status: h.status
      };
    });
  }

  /**
   * Synchronize holidays from configured provider into MySQL cache
   */
  async synchronizeCalendarHolidays(year, country = 'IN', region = 'GJ') {
    try {
      console.log(`[HolidayService]: Synchronizing holidays for Country: ${country}, Region: ${region}, Year: ${year}...`);
      const providerHolidays = await providerAdapter.fetchHolidays({ year, country, region });

      if (!providerHolidays || providerHolidays.length === 0) {
        console.warn(`[HolidayService]: Provider returned 0 holidays for ${country}/${region}/${year}.`);
        return 0;
      }

      let syncedCount = 0;
      for (const item of providerHolidays) {
        if (!item.holiday_date || !item.name) continue;

        const existing = await Holiday.findOne({
          where: {
            holiday_date: item.holiday_date,
            name: item.name,
            country: item.country,
            calendar_region: item.calendar_region
          }
        });

        if (!existing) {
          await Holiday.create({
            name: item.name,
            holiday_date: item.holiday_date,
            day: item.day,
            day_name: item.day_name,
            month: item.month,
            type: item.type,
            source: 'calendar_provider',
            country: item.country,
            calendar_region: item.calendar_region,
            is_optional: Boolean(item.is_optional),
            is_custom: false,
            description: item.description || item.name,
            status: 'ACTIVE'
          });
          syncedCount++;
        }
      }

      console.log(`[HolidayService]: Successfully synchronized ${syncedCount} new holidays for ${year}.`);
      return syncedCount;
    } catch (err) {
      console.error(`[HolidayService Error]: Synchronization failed for ${country}/${region}/${year}:`, err.message);
      return 0;
    }
  }

  /**
   * Add custom company-specific holiday (HR/Admin only)
   */
  async createCustomHoliday(data) {
    const { name, holiday_date, type, description, is_optional, country, region } = data;
    if (!name || !holiday_date) {
      throw { status: 400, message: 'Holiday name and date are required.' };
    }

    const config = await this.getConfiguredLocation();
    const d = new Date(holiday_date);
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

    const dayName = isNaN(d.getTime()) ? '' : daysOfWeek[d.getDay()];
    const dayNum = isNaN(d.getTime()) ? '' : String(d.getDate()).padStart(2, '0');
    const monthShort = isNaN(d.getTime()) ? '' : months[d.getMonth()];

    return await Holiday.create({
      name: String(name).trim(),
      holiday_date,
      day: dayNum,
      day_name: dayName,
      month: monthShort,
      type: type || 'Company Holiday',
      source: 'company',
      country: country ? String(country).toUpperCase() : config.country,
      calendar_region: region ? String(region).toUpperCase() : config.region,
      is_optional: Boolean(is_optional),
      is_custom: true,
      description: description || 'Company Custom Holiday',
      status: 'ACTIVE'
    });
  }

  /**
   * Check if a given date is an official active holiday (used by attendance engine)
   */
  async isHoliday(dateString) {
    if (!dateString) return false;
    const date = typeof dateString === 'string' ? dateString.substring(0, 10) : dateString.toISOString().split('T')[0];

    const holiday = await Holiday.findOne({
      where: {
        holiday_date: date,
        status: 'ACTIVE',
        is_optional: false
      }
    });

    return Boolean(holiday);
  }

  /**
   * Automatic current & next year synchronization job (e.g. 2026 & 2027)
   */
  async syncUpcomingYears() {
    try {
      const currentYear = new Date().getFullYear();
      const nextYear = currentYear + 1;
      const config = await this.getConfiguredLocation();

      console.log(`[HolidaySyncJob]: Checking & syncing upcoming years (${currentYear}, ${nextYear})...`);
      await this.getHolidaysForYear(currentYear, { country: config.country, region: config.region });
      await this.getHolidaysForYear(nextYear, { country: config.country, region: config.region });
      console.log(`[HolidaySyncJob]: Finished synchronization for years ${currentYear} & ${nextYear}.`);
    } catch (err) {
      console.error('[HolidaySyncJob Error]:', err.message);
    }
  }

  /**
   * Send automated notifications to active employees 1 day before an upcoming holiday
   */
  async sendHolidayReminderNotifications() {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      const upcomingHolidays = await Holiday.findAll({
        where: {
          holiday_date: tomorrowStr,
          status: 'ACTIVE',
          is_optional: false
        }
      });

      if (!upcomingHolidays || upcomingHolidays.length === 0) return;

      const activeUsers = await User.findAll({ where: { status: 'ACTIVE' } });
      if (!activeUsers || activeUsers.length === 0) return;

      for (const holiday of upcomingHolidays) {
        const title = `🔔 Holiday Tomorrow: ${holiday.name}`;
        const message = `Tomorrow (${holiday.holiday_date}, ${holiday.day_name || 'Public Holiday'}) is an official holiday for ${holiday.name}. All office operations and regular shifts are excused.`;

        for (const user of activeUsers) {
          // Prevent duplicate notification for same user and holiday date
          const existingNotif = await Notification.findOne({
            where: {
              user_id: user.id,
              title,
              type: 'HOLIDAY'
            }
          });

          if (!existingNotif) {
            await Notification.create({
              user_id: user.id,
              title,
              message,
              type: 'HOLIDAY',
              is_read: false
            });
          }
        }
        console.log(`[HolidayNotification]: Broadcast reminder sent for upcoming holiday: ${holiday.name} on ${tomorrowStr}.`);
      }
    } catch (err) {
      console.error('[HolidayNotification Error]:', err.message);
    }
  }
}

module.exports = new HolidayService();
