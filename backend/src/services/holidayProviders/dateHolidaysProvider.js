const Holidays = require('date-holidays');
const HolidayProvider = require('./holidayProvider');

/**
 * date-holidays library provider implementation
 * Supports 150+ countries and state-level regions (e.g., India / Gujarat - 'IN', 'GJ')
 */
class DateHolidaysProvider extends HolidayProvider {
  constructor() {
    super('DateHolidaysProvider');
  }

  async fetchHolidays({ year, country = 'IN', region = 'GJ' }) {
    const normalizedCountry = String(country).toUpperCase();
    const normalizedRegion = String(region).toUpperCase();

    let hd;
    try {
      // Try initializing with Country + Region (e.g. 'IN', 'GJ')
      hd = new Holidays(normalizedCountry, normalizedRegion);
    } catch (err) {
      // Fallback to Country only
      hd = new Holidays(normalizedCountry);
    }

    const rawList = hd.getHolidays(year) || [];
    const normalizedList = [];

    for (const item of rawList) {
      if (!item.date || !item.name) continue;

      const dateStr = item.date.substring(0, 10);
      let type = 'Public Holiday';
      let isOptional = false;

      if (item.type === 'optional') {
        type = 'Optional Holiday';
        isOptional = true;
      } else if (item.type === 'observance') {
        type = 'Observance';
        isOptional = true;
      } else if (item.type === 'bank') {
        type = 'Bank Holiday';
      } else if (item.type === 'national' || item.type === 'public') {
        type = 'National Holiday';
      }

      normalizedList.push(
        this.normalizeHoliday({
          name: item.name,
          dateStr,
          type,
          description: item.name,
          country: normalizedCountry,
          region: normalizedRegion,
          isOptional
        })
      );
    }

    return normalizedList;
  }
}

module.exports = DateHolidaysProvider;
