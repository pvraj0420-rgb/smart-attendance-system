/**
 * Base Abstract Class for Holiday Providers
 */
class HolidayProvider {
  constructor(name = 'GenericHolidayProvider') {
    this.name = name;
  }

  /**
   * Fetch holidays for a given year, country, and region
   * @param {Object} params
   * @param {number} params.year - e.g. 2026
   * @param {string} params.country - e.g. 'IN' or 'India'
   * @param {string} [params.region] - e.g. 'GJ' or 'Gujarat'
   * @returns {Promise<Array<Object>>} Normalized holiday list
   */
  async fetchHolidays({ year, country, region }) {
    throw new Error(`fetchHolidays() is not implemented in ${this.name}`);
  }

  /**
   * Normalize raw provider holiday data into standardized format
   */
  normalizeHoliday({ name, dateStr, type, description, country, region, isOptional = false }) {
    const d = new Date(dateStr);
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

    const dayName = isNaN(d.getTime()) ? '' : daysOfWeek[d.getDay()];
    const dayNum = isNaN(d.getTime()) ? '' : String(d.getDate()).padStart(2, '0');
    const monthShort = isNaN(d.getTime()) ? '' : months[d.getMonth()];

    return {
      name: String(name).trim(),
      holiday_date: dateStr,
      day: dayNum,
      day_name: dayName,
      month: monthShort,
      type: type || 'Public Holiday',
      source: 'calendar_provider',
      country: country || 'IN',
      calendar_region: region || 'GJ',
      is_optional: Boolean(isOptional),
      is_custom: false,
      description: description || name,
      status: 'ACTIVE'
    };
  }
}

module.exports = HolidayProvider;
