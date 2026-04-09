import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('cp_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 403) {
      localStorage.removeItem('cp_token');
      localStorage.removeItem('cp_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);
export const changePassword = (data) => API.put('/auth/change-password', data);

// Sessions
export const getCounsellors = () => API.get('/sessions/counsellors');
export const getCounsellorById = (id) => API.get(`/sessions/counsellors/${id}`);
export const bookSession = (data) => API.post('/sessions/book', data);
export const getStudentSessions = () => API.get('/sessions/my');
export const getCounsellorSessions = () => API.get('/sessions/counsellor');
export const updateSessionStatus = (id, status) => API.put(`/sessions/${id}/status`, { status });
export const sendMeetLink = (id, meet_link) => API.put(`/sessions/${id}/meet-link`, { meet_link });
export const saveNotes = (id, data) => API.post(`/sessions/${id}/notes`, data);
export const getNotes = (id) => API.get(`/sessions/${id}/notes`);
export const submitFeedback = (id, data) => API.post(`/sessions/${id}/feedback`, data);
export const getAllSessions = () => API.get('/sessions/all');

// Admin
export const getAdminDashboard = () => API.get('/admin/dashboard');
export const getAdminStudents = () => API.get('/admin/students');
export const getStudentDetail = (id) => API.get(`/admin/students/${id}`);
export const getAdminCounsellors = () => API.get('/admin/counsellors');
export const addCounsellor = (data) => API.post('/admin/counsellors', data);
export const toggleUserStatus = (id) => API.put(`/admin/users/${id}/toggle`);
export const deleteUser = (id) => API.delete(`/admin/users/${id}`);

// Notifications
export const getNotifications = () => API.get('/notifications');
export const markAllRead = () => API.put('/notifications/read-all');
export const markRead = (id) => API.put(`/notifications/${id}/read`);

export default API;
