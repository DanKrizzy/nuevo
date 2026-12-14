import api from './api.js';

const unwrap = (response) => response.data;

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data.data),
  me: () => api.get('/auth/me').then((r) => r.data.data.user),
  updateProfile: (payload) => api.patch('/auth/me', payload).then((r) => r.data.data.user),
  changePassword: (payload) => api.patch('/auth/password', payload).then((r) => r.data),
  deleteAccount: () => api.delete('/auth/me').then((r) => r.data),
};

export const propertiesApi = {
  list: (params) => api.get('/properties', { params }).then(unwrap),
  home: () => api.get('/properties/home').then((r) => r.data.data),
  get: (slug) => api.get(`/properties/${slug}`).then((r) => r.data.data.property),
  similar: (id) => api.get(`/properties/${id}/similar`).then((r) => r.data.data.properties),
  mine: (params) => api.get('/properties/mine', { params }).then(unwrap),
  create: (payload) => api.post('/properties', payload).then((r) => r.data.data.property),
  update: (id, payload) => api.patch(`/properties/${id}`, payload).then((r) => r.data.data.property),
  archive: (id) => api.delete(`/properties/${id}`).then((r) => r.data),
  performance: (id) => api.get(`/properties/${id}/performance`).then((r) => r.data.data),
};

export const favoritesApi = {
  list: () => api.get('/favorites').then((r) => r.data.data.properties),
  ids: () => api.get('/favorites/ids').then((r) => r.data.data.propertyIds),
  toggle: (propertyId) => api.post('/favorites/toggle', { propertyId }).then((r) => r.data.data),
};

export const inquiriesApi = {
  create: (payload) => api.post('/inquiries', payload).then((r) => r.data),
  mine: () => api.get('/inquiries/mine').then((r) => r.data.data.inquiries),
  received: () => api.get('/inquiries/received').then((r) => r.data.data.inquiries),
  updateStatus: (id, status) =>
    api.patch(`/inquiries/${id}/status`, { status }).then((r) => r.data.data.inquiry),
};

export const appointmentsApi = {
  create: (payload) => api.post('/appointments', payload).then((r) => r.data),
  mine: () => api.get('/appointments/mine').then((r) => r.data.data.appointments),
  received: () => api.get('/appointments/received').then((r) => r.data.data.appointments),
  updateStatus: (id, status) =>
    api.patch(`/appointments/${id}/status`, { status }).then((r) => r.data.data.appointment),
};

export const verificationApi = {
  submit: (propertyId, notes) =>
    api.post(`/verification/${propertyId}/submit`, { notes }).then((r) => r.data.data.request),
  mine: () => api.get('/verification/mine').then((r) => r.data.data.requests),
  propertyDocuments: (propertyId) =>
    api.get(`/verification/property/${propertyId}/documents`).then((r) => r.data.data.documents),
  adminRequests: (params) =>
    api.get('/verification/admin/requests', { params }).then((r) => r.data.data.requests),
  review: (id, payload) =>
    api.patch(`/verification/admin/requests/${id}/review`, payload).then((r) => r.data.data.request),
  downloadDocument: (id) => api.get(`/verification/documents/${id}/download`, { responseType: 'blob' }),
};

export const adminApi = {
  stats: () => api.get('/admin/stats').then((r) => r.data.data),
  users: (params) => api.get('/admin/users', { params }).then(unwrap),
  updateUser: (id, payload) => api.patch(`/admin/users/${id}`, payload).then((r) => r.data.data.user),
  properties: (params) => api.get('/admin/properties', { params }).then(unwrap),
  updateProperty: (id, payload) =>
    api.patch(`/admin/properties/${id}`, payload).then((r) => r.data.data.property),
  testimonials: () => api.get('/admin/testimonials').then((r) => r.data.data.testimonials),
  createTestimonial: (payload) =>
    api.post('/admin/testimonials', payload).then((r) => r.data.data.testimonial),
  updateTestimonial: (id, payload) =>
    api.patch(`/admin/testimonials/${id}`, payload).then((r) => r.data.data.testimonial),
  deleteTestimonial: (id) => api.delete(`/admin/testimonials/${id}`).then((r) => r.data),
  settings: () => api.get('/admin/settings').then((r) => r.data.data.settings),
  saveSettings: (settings) =>
    api.put('/admin/settings', { settings }).then((r) => r.data.data.settings),
  reports: (params) => api.get('/admin/reports', { params }).then((r) => r.data.data.reports),
  updateReport: (id, payload) =>
    api.patch(`/admin/reports/${id}`, payload).then((r) => r.data.data.report),
  reviews: (params) => api.get('/admin/reviews', { params }).then((r) => r.data.data.reviews),
  updateReview: (id, payload) =>
    api.patch(`/admin/reviews/${id}`, payload).then((r) => r.data.data.review),
};

export const uploadsApi = {
  images: (files) => {
    const form = new FormData();
    Array.from(files).forEach((file) => form.append('images', file));
    return api
      .post('/uploads/images', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.data.images);
  },
  documents: (files, propertyId, type) => {
    const form = new FormData();
    Array.from(files).forEach((file) => form.append('documents', file));
    form.append('propertyId', propertyId);
    form.append('type', type);
    return api
      .post('/uploads/documents', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.data.documents);
  },
  deleteImage: (id) => api.delete(`/uploads/images/${id}`).then((r) => r.data),
  deleteDocument: (id) => api.delete(`/uploads/documents/${id}`).then((r) => r.data),
};

export const contentApi = {
  meta: () => api.get('/content/meta').then((r) => r.data.data),
  testimonials: () => api.get('/content/testimonials').then((r) => r.data.data.testimonials),
  settings: () => api.get('/content/settings').then((r) => r.data.data.settings),
};

export const savedSearchApi = {
  list: () => api.get('/saved-searches').then((r) => r.data.data.searches),
  create: (payload) => api.post('/saved-searches', payload).then((r) => r.data.data.search),
  remove: (id) => api.delete(`/saved-searches/${id}`).then((r) => r.data),
};

export const notificationsApi = {
  list: () => api.get('/notifications').then((r) => r.data.data),
  markAllRead: () => api.patch('/notifications/read-all').then((r) => r.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
};

export const kubakaApi = {
  assess: (payload) => api.post('/kubaka/assess', payload).then((r) => r.data.data),
};

export const discoveryApi = {
  smartSearch: (payload) => api.post('/discover/smart-search', payload).then((r) => r.data.data),
  history: () => api.get('/discover/history').then((r) => r.data.data.history),
  clearHistory: () => api.delete('/discover/history').then((r) => r.data),
  recentlyViewed: (params) =>
    api.get('/discover/recently-viewed', { params }).then((r) => r.data.data.recent),
  recordView: (propertyId) =>
    api.post('/discover/recently-viewed', { propertyId }).then((r) => r.data),
  recommendations: (params) =>
    api.get('/discover/recommendations', { params }).then((r) => r.data.data.recommendations),
  compare: (ids) =>
    api.get('/discover/compare', { params: { ids: ids.join(',') } }).then((r) => r.data.data),
};

export const agentsApi = {
  list: (params) => api.get('/agents', { params }).then((r) => r.data.data),
  get: (id) => api.get(`/agents/${id}`).then((r) => r.data.data),
  review: (id, payload) => api.post(`/agents/${id}/reviews`, payload).then((r) => r.data),
  toggleFavorite: (id) => api.post(`/agents/${id}/favorite`).then((r) => r.data.data),
  favorites: () => api.get('/agents/favorites').then((r) => r.data.data.agents),
};

export const toolsApi = {
  investment: (payload) => api.post('/tools/investment', payload).then((r) => r.data.data),
  propertyNeighborhood: (slug, params) =>
    api.get(`/tools/properties/${slug}/neighborhood`, { params }).then((r) => r.data.data),
};

export const seoApi = {
  property: (slug) => api.get(`/seo/property/${slug}`).then((r) => r.data.data),
};

export const premiumApi = {
  plans: () => api.get('/premium/plans').then((r) => r.data.data),
  mySubscriptions: () => api.get('/premium/subscriptions/me').then((r) => r.data.data.subscriptions),
  join: (planId) => api.post(`/premium/plans/${planId}/join`).then((r) => r.data),
};

export const reportsApi = {
  create: (payload) => api.post('/reports', payload).then((r) => r.data),
};

export const assistantApi = {
  chat: (payload) => api.post('/assistant/chat', payload).then((r) => r.data.data),
};
