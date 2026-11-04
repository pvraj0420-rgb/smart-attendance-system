/**
 * Universal Date Utility
 * Formats dates consistently across all Smart HRM pages to DD-MM-YYYY
 */

/**
 * Format any date string, timestamp, or Date object to DD-MM-YYYY
 * @param {string|Date|number} dateInput - The date to format
 * @param {string} fallback - Fallback value if date is invalid or empty
 * @returns {string} Formatted date in DD-MM-YYYY format (e.g. 04-11-2026)
 */
export const formatDate = (dateInput, fallback = '--') => {
  if (!dateInput) return fallback;

  try {
    // If already in YYYY-MM-DD string format (common from MySQL DATE)
    if (typeof dateInput === 'string') {
      const trimmed = dateInput.trim();
      const isoDateOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (isoDateOnly) {
        const [, year, month, day] = isoDateOnly;
        return `${day}-${month}-${year}`;
      }
      // If already DD-MM-YYYY or DD/MM/YYYY
      const ddmmyyyy = trimmed.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
      if (ddmmyyyy) {
        const [, day, month, year] = ddmmyyyy;
        return `${day}-${month}-${year}`;
      }
    }

    const d = new Date(dateInput);
    if (isNaN(d.getTime())) {
      return String(dateInput || fallback);
    }

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    return `${day}-${month}-${year}`;
  } catch (err) {
    return String(dateInput || fallback);
  }
};

/**
 * Format any timestamp or Date object to DD-MM-YYYY HH:mm:ss or DD-MM-YYYY hh:mm A
 * @param {string|Date|number} dateInput - The date/timestamp to format
 * @param {boolean} includeTime12h - Whether to include 12-hour time (AM/PM)
 * @param {string} fallback - Fallback if invalid
 * @returns {string} Formatted date and time (e.g. 04-11-2026 09:30 AM)
 */
export const formatDateTime = (dateInput, includeTime12h = true, fallback = '--') => {
  if (!dateInput) return fallback;

  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) {
      return formatDate(dateInput, fallback);
    }

    const datePart = formatDate(d);

    if (!includeTime12h) {
      const hours = String(d.getHours()).padStart(2, '0');
      const mins = String(d.getMinutes()).padStart(2, '0');
      return `${datePart} ${hours}:${mins}`;
    }

    const timeString = d.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });

    return `${datePart} ${timeString}`;
  } catch (err) {
    return String(dateInput || fallback);
  }
};

export default {
  formatDate,
  formatDateTime,
};

