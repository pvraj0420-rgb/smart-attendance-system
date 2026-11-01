const DateHolidaysProvider = require('./dateHolidaysProvider');
const NagerDateProvider = require('./nagerDateProvider');

/**
 * Pluggable Holiday Provider Adapter Factory
 * Allows switching providers via environment variables or settings without modifying business logic
 */
class ProviderAdapter {
  constructor() {
    this.providers = {
      'date-holidays': new DateHolidaysProvider(),
      'nager': new NagerDateProvider()
    };
  }

  /**
   * Get active provider name from ENV or default
   */
  getActiveProviderName() {
    return process.env.HOLIDAY_PROVIDER || 'date-holidays';
  }

  /**
   * Fetch holidays using active provider with automatic fallback
   */
  async fetchHolidays({ year, country = 'IN', region = 'GJ' }) {
    const primaryName = this.getActiveProviderName();
    const primaryProvider = this.providers[primaryName] || this.providers['date-holidays'];

    try {
      const results = await primaryProvider.fetchHolidays({ year, country, region });
      if (results && results.length > 0) {
        return results;
      }
    } catch (primaryErr) {
      console.warn(`[ProviderAdapter]: Primary provider (${primaryName}) failed: ${primaryErr.message}. Attempting fallback...`);
    }

    // Try fallback providers
    for (const [name, provider] of Object.entries(this.providers)) {
      if (name === primaryName) continue;
      try {
        const fallbackResults = await provider.fetchHolidays({ year, country, region });
        if (fallbackResults && fallbackResults.length > 0) {
          console.log(`[ProviderAdapter]: Successfully retrieved holidays using fallback provider (${name})`);
          return fallbackResults;
        }
      } catch (fallbackErr) {
        console.warn(`[ProviderAdapter]: Fallback provider (${name}) failed: ${fallbackErr.message}`);
      }
    }

    return [];
  }
}

module.exports = new ProviderAdapter();
