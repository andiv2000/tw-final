import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Events endpoints
export const eventsAPI = {
  getAll: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
  getOrganizerEvents: () => api.get('/events/organizer/my-events'),
};

// Participants endpoints
export const participantsAPI = {
  register: (data) => api.post('/participants', data),
  cancel: (id) => api.delete(`/participants/${id}`),
  getEventParticipants: (eventId) => api.get(`/participants/event/${eventId}`),
  getUserRegistrations: () => api.get('/participants/user/my-registrations'),
  updateStatus: (id, data) => api.put(`/participants/${id}`, data),
};

// Messages endpoints
export const messagesAPI = {
  send: (data) => api.post('/messages', data),
  getEventMessages: (eventId, params) => api.get(`/messages/event/${eventId}`, { params }),
  update: (id, data) => api.put(`/messages/${id}`, data),
  delete: (id) => api.delete(`/messages/${id}`),
};

// Users endpoints
export const usersAPI = {
  getById: (id) => api.get(`/users/${id}`),
  getOrganizers: () => api.get('/users/organizers'),
};

// Reactions endpoints
export const reactionsAPI = {
  addReaction: (data) => api.post('/reactions', data),
  deleteReaction: (id) => api.delete(`/reactions/${id}`),
  getMessageReactions: (messageId) => api.get(`/reactions/message/${messageId}`),
  getUserReaction: (messageId, userId) => api.get(`/reactions/message/${messageId}/user/${userId}`),
};

// Tickets endpoints
export const ticketsAPI = {
  create: (data) => api.post('/tickets', data),
  getById: (id) => api.get(`/tickets/${id}`),
  getUserTickets: (userId) => api.get(`/tickets/user/${userId}`),
  getEventTickets: (eventId) => api.get(`/tickets/event/${eventId}`),
  updateStatus: (id, data) => api.put(`/tickets/${id}/status`, data),
  cancel: (id) => api.put(`/tickets/${id}/cancel`),
};

// Payments endpoints
export const paymentsAPI = {
  processPayment: (data) => api.post('/payments/process', data),
  getById: (id) => api.get(`/payments/${id}`),
  getTicketPayment: (ticketId) => api.get(`/payments/ticket/${ticketId}`),
  getUserPayments: (userId) => api.get(`/payments/user/${userId}`),
  refund: (id) => api.post(`/payments/${id}/refund`),
  validateCard: (data) => api.post('/payments/validate-card', data),
};

export default api;
