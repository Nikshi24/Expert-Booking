import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject({ ...error, message });
  }
);

export const expertsAPI = {
  getAll: (params) => api.get('/experts', { params }),
  getById: (id) => api.get(`/experts/${id}`),
};

export const bookingsAPI = {
  create: (data) => api.post('/bookings', data),
  getByEmail: (email) => api.get('/bookings', { params: { email } }),
  updateStatus: (id, status) => api.patch(`/bookings/${id}/status`, { status }),
};

export default api;
