const https = require('https');
const HolidayProvider = require('./holidayProvider');

/**
 * Nager.Date Public Holidays REST API Provider
 * Free, live REST API for public holidays across 100+ countries
 */
class NagerDateProvider extends HolidayProvider {
  constructor() {
    super('NagerDateProvider');
  }

  fetchJson(url) {
    return new Promise((resolve, reject) => {
      https
        .get(url, { headers: { 'User-Agent': 'SmartAttendanceSystem/1.0' } }, (res) => {
          let data = '';
          if (res.statusCode < 200 || res.statusCode >= 300) {
            return reject(new Error(`HTTP Status ${res.statusCode}`));
          }
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            try {
              resolve(JSON.parse(data));
            } catch (err) {
              reject(err);
            }
          });
        })
        .on('error', reject);
    });
  }

  async fetchHolidays({ year, country = 'IN', region = 'GJ' }) {
    const countryCode = String(country).toUpperCase();
    const url = `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`;

    const rawList = await this.fetchJson(url);
    if (!Array.isArray(rawList)) return [];

    return rawList.map((item) =>
      this.normalizeHoliday({
        name: item.localName || item.name,
        dateStr: item.date,
        type: item.types?.[0] || 'Public Holiday',
        description: item.name || item.localName,
        country: countryCode,
        region: region || 'GJ',
        isOptional: !item.global
      })
    );
  }
}

module.exports = NagerDateProvider;
