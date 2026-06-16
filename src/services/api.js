import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('userToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      const code = error.response?.data?.code;
      if (code === 'TABLE_CLOSED') {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userSession');
        window.location.href = '/login?closed=1';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  requestTableChange: (requestedTableNumber) =>
    api.post('/auth/table-change-request', { requestedTableNumber }),
  tableChangeStatus: () => api.get('/auth/table-change-request/status'),
};

export const menuAPI = {
  getItems: (params) => api.get('/menu', { params }),
};

export const orderAPI = {
  getOrders: () => api.get('/orders'),
  getBill: () => api.get('/orders/bill'),
  createOrder: (items) => api.post('/orders', { items }),
  confirmOrder: (id) => api.patch(`/orders/${id}/confirm`),
  setPaymentMethod: (id, paymentMethod) =>
    api.patch(`/orders/${id}/payment-method`, { paymentMethod }),
};

export const paymentAPI = {
  createRazorpayOrder: (orderId) => api.post('/payments/create-order', { orderId }),
  verifyPayment: (data) => api.post('/payments/verify', data),
};

export const settingsAPI = {
  getPublic: () => api.get('/admin/settings/public'),
};
