import api from './api';

/**
 * Live Holiday Calendar API Service
 * Connects frontend React components to backend dynamic holiday endpoints.
 */

// Get holidays for a specific year (with optional country & region)
export const getHolidays = (year = new Date().getFullYear(), params = {}) => {
  return api.get('/holidays', {
    params: {
      year,
      ...params,
    },
  });
};

// Get single holiday by ID
export const getHolidayById = (id) => {
  return api.get(`/holidays/${id}`);
};

// Create custom company holiday (HR/Admin only)
export const createCustomHoliday = (data) => {
  return api.post('/holidays/custom', data);
};

// Update existing holiday (HR/Admin only)
export const updateHoliday = (id, data) => {
  return api.put(`/holidays/${id}`, data);
};

// Delete holiday (HR/Admin only)
export const deleteHoliday = (id) => {
  return api.delete(`/holidays/${id}`);
};

// Manually trigger live holiday synchronization from provider (HR/Admin only)
export const syncHolidays = (year = new Date().getFullYear(), params = {}) => {
  return api.post('/holidays/sync', {
    year,
    ...params,
  });
};

export default {
  getHolidays,
  getHolidayById,
  createCustomHoliday,
  updateHoliday,
  deleteHoliday,
  syncHolidays,
};
