import api from './api';

/**
 * Fetch published legal page by key (e.g. 'terms', 'privacy')
 */
export const fetchLegalPage = async (key) => {
  const response = await api.get(`/legal-pages/${key}`);
  return response.data;
};

/**
 * Fetch published Support FAQs
 */
export const fetchFaqs = async () => {
  const response = await api.get('/support/faqs');
  return response.data;
};

/**
 * Submit a support ticket (Public or Authenticated)
 */
export const submitSupportTicket = async (data) => {
  const response = await api.post('/support/tickets', data);
  return response.data;
};

/**
 * Fetch current user's submitted support tickets
 */
export const fetchMyTickets = async () => {
  const response = await api.get('/support/my-tickets');
  return response.data;
};

export default {
  fetchLegalPage,
  fetchFaqs,
  submitSupportTicket,
  fetchMyTickets
};
