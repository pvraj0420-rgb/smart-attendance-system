const Holidays = require('date-holidays');
const { Holiday, Setting } = require('../models');
const { Op } = require('sequelize');

class HolidayService {
  /**
   * Get currently configured country/region code from settings
   */
  async getActiveRegion() {
    try {
      const setting = await Setting.findOne({ where: { setting_key: 'holiday_calendar' } });
      return setting?.setting_value || 'IN';
    } catch (e) {
      return 'IN';
    }
  }

  /**
   * Fetch holidays for a specific year, syncing with calendar provider & database cache
   */
  async getHolidaysForYear(targetYear = new Date().getFullYear(), customRegion = null) {
    const year = parseInt(targetYear, 10) || new Date().getFullYear();
    const region = customRegion || (await this.getActiveRegion());

    // 1. Sync calendar provider holidays into database if not yet cached
    await this.synchronizeCalendarHolidays(year, region);

    // 2. Fetch all holidays for this year from DB (both synchronized + custom company holidays)
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;

    const holidays = await Holiday.findAll({
      where: {
        holiday_date: {
          [Op.between]: [startDate, endDate]
        },
        status: 'ACTIVE'
      },
      order: [['holiday_date', 'ASC']]
    });

    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

    return holidays.map((h) => {
      const d = new Date(h.holiday_date);
      const dayName = isNaN(d.getTime()) ? '' : daysOfWeek[d.getDay()];
      const dayNum = isNaN(d.getTime()) ? '' : String(d.getDate()).padStart(2, '0');
      const monthShort = isNaN(d.getTime()) ? '' : months[d.getMonth()];

      return {
        id: h.id,
        name: h.name,
        date: h.holiday_date,
        holiday_date: h.holiday_date,
        day: h.day || dayNum,
        day_name: dayName,
        month: h.month || monthShort,
        description: h.description,
        type: h.type || 'Public Holiday',
        source: h.source || 'calendar_api',
        calendar_region: h.calendar_region || region,
        is_optional: Boolean(h.is_optional),
        status: h.status
      };
    });
  }

  /**
   * Synchronize holidays from date-holidays library into MySQL/SQLite database cache
   */
  async synchronizeCalendarHolidays(year, region = 'IN') {
    try {
      const hd = new Holidays(region);
      const calendarHolidays = hd.getHolidays(year) || [];

      const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

      for (const item of calendarHolidays) {
        if (!item.date || !item.name) continue;
        const dateStr = item.date.substring(0, 10);
        const d = new Date(dateStr);
        const day = String(d.getDate()).padStart(2, '0');
        const month = months[d.getMonth()];

        let type = 'Public Holiday';
        if (item.type === 'optional') type = 'Optional Holiday';
        else if (item.type === 'observance') type = 'Observance';
        else if (item.type === 'bank') type = 'Bank Holiday';
        else if (item.type === 'national') type = 'National Holiday';

        const existing = await Holiday.findOne({
          where: {
            holiday_date: dateStr,
            name: item.name,
            calendar_region: region
          }
        });

        if (!existing) {
          await Holiday.create({
            name: item.name,
            holiday_date: dateStr,
            day,
            month,
            type,
            source: 'calendar_api',
            calendar_region: region,
            is_optional: item.type === 'optional',
            description: item.name,
            status: 'ACTIVE'
          });
        }
      }
    } catch (err) {
      console.warn(`[HolidayService]: Error syncing calendar holidays for ${region}/${year}:`, err.message);
    }
  }

  /**
   * Add custom company-specific holiday
   */
  async createCustomHoliday(data) {
    const { name, holiday_date, type, description, is_optional } = data;
    const d = new Date(holiday_date);
    const day = String(d.getDate()).padStart(2, '0');
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const month = months[d.getMonth()];
    const region = await this.getActiveRegion();

    return await Holiday.create({
      name,
      holiday_date,
      day,
      month,
      type: type || 'Company Holiday',
      source: 'company',
      calendar_region: region,
      is_optional: Boolean(is_optional),
      description: description || 'Company Custom Holiday',
      status: 'ACTIVE'
    });
  }

  /**
   * Check if a given date is an active official holiday
   */
  async isHoliday(dateString) {
    const date = typeof dateString === 'string' ? dateString : dateString.toISOString().split('T')[0];
    const holiday = await Holiday.findOne({
      where: {
        holiday_date: date,
        status: 'ACTIVE',
        is_optional: false
      }
    });
    return Boolean(holiday);
  }
}

module.exports = new HolidayService();
