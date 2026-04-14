import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('ke_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ke_token');
      localStorage.removeItem('ke_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (d) => API.post('/auth/register', d),
  verifyOTP: (d) => API.post('/auth/verify-otp', d),
  login: (d) => API.post('/auth/login', d),
  forgotPassword: (d) => API.post('/auth/forgot-password', d),
  resetPassword: (d) => API.post('/auth/reset-password', d),
  resendOTP: (d) => API.post('/auth/resend-otp', d),
  getMe: () => API.get('/auth/me'),
  updateProfile: (d) => API.put('/auth/update-profile', d),
  toggleWishlist: (id) => API.post(`/auth/wishlist/${id}`),
};

export const productAPI = {
  getAll: (p) => API.get('/products', { params: p }),
  getOne: (id) => API.get(`/products/${id}`),
  addReview: (id, d) => API.post(`/products/${id}/review`, d),
  create: (d) => API.post('/products', d),
  update: (id, d) => API.put(`/products/${id}`, d),
  delete: (id) => API.delete(`/products/${id}`),
  getMyReviews: () => API.get('/products/my-reviews'),
  getAllReviews: () => API.get('/products/reviews'),
  getFeaturedReviews: () => API.get('/products/reviews/featured'),
  toggleFeaturedReview: (productId, reviewId) => API.put(`/products/${productId}/review/${reviewId}/feature`),
  deleteReview: (productId, reviewId) => API.delete(`/products/${productId}/review/${reviewId}`),
};

export const cartAPI = {
  get: () => API.get('/cart'),
  add: (d) => API.post('/cart/add', d),
  update: (id, d) => API.put(`/cart/${id}`, d),
  remove: (id) => API.delete(`/cart/${id}`),
  clear: () => API.delete('/cart'),
};

export const orderAPI = {
  create: (d) => API.post('/orders', d),
  getMy: (p) => API.get('/orders/my', { params: p }),
  getMyCustomSoaps: () => API.get('/orders/my-custom-soaps'),
  updateCustomSoapName: (orderId, itemId, payload) => API.put(`/orders/my-custom-soaps/${orderId}/${itemId}`, payload),
  getOne: (id) => API.get(`/orders/${id}`),
  cancel: (id, d) => API.put(`/orders/${id}/cancel`, d),
  getAll: (p) => API.get('/orders', { params: p }),
  updateStatus: (id, d) => API.put(`/orders/${id}/status`, d),
  updatePaymentStatus: (id, d) => API.put(`/orders/${id}/payment-status`, d),
  delete: (id) => API.delete(`/orders/${id}`),
};

export const customSoapAPI = {
  getConfig: () => API.get('/custom-soap/config'),
  getCompatible: (baseId, selectedIngredients) =>
    API.get(`/custom-soap/compatible/${baseId}`, {
      params: selectedIngredients ? { selectedIngredients } : {},
    }),
  calculatePrice: (d) => API.post('/custom-soap/calculate-price', d),
};

export const recommendationAPI = {
  getOptions: () => API.get('/recommendations/options'),
  get: (d) => API.post('/recommendations', d),
};

export const paymentAPI = {
  createRazorpay: (d) => API.post('/payment/create-order', d),
  verify: (d) => API.post('/payment/verify', d),
  cod: (d) => API.post('/payment/cod', d),
};

export const adminAPI = {
  getDashboard: (p) => API.get('/admin/dashboard', { params: p }),
  getUsers: (p) => API.get('/admin/users', { params: p }),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  getOrdersReport: () => API.get('/admin/reports/orders', { responseType: 'blob' }),
  getProductsReport: () => API.get('/admin/reports/products', { responseType: 'blob' }),
  getUsersReport: () => API.get('/admin/reports/users', { responseType: 'blob' }),
};

export const ingredientAPI = {
  getAll: () => API.get('/ingredients'),
  create: (d) => API.post('/ingredients', d),
  update: (id, d) => API.put(`/ingredients/${id}`, d),
  delete: (id) => API.delete(`/ingredients/${id}`),
};

export const settingsAPI = {
  get: () => API.get('/settings'),
  update: (data) => API.put('/settings', data),
};

export const supportAPI = {
  submit: (data) => API.post('/support', data),
  getAll: (params) => API.get('/support', { params }), // Admin only
  updateStatus: (id, payload) => API.put(`/support/${id}/status`, payload), // Admin only
  delete: (id) => API.delete(`/support/${id}`), // Admin only
};

export const uploadAPI = {
  uploadImage: (formData) => API.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
};

export const messageAPI = {
  getMy: () => API.get('/messages/my'),
  markAsRead: (id) => API.put(`/messages/${id}/read`),
  delete: (id) => API.delete(`/messages/${id}`)
};

export default API;

// ── Builder Admin API ────────────────────────────────────────────────────────
const builderAPI = (path) => ({
  getAll:       ()     => API.get(`/builder-admin/${path}`),
  getOne:       (id)   => API.get(`/builder-admin/${path}/${id}`),
  create:       (data) => API.post(`/builder-admin/${path}`, data),
  update:       (id, data) => API.put(`/builder-admin/${path}/${id}`, data),
  remove:       (id)   => API.delete(`/builder-admin/${path}/${id}`),
  toggle:       (id)   => API.patch(`/builder-admin/${path}/${id}/toggle`),
  reorder:      (order) => API.post(`/builder-admin/${path}/reorder`, { order }),
  setIncompatible: (id, data) => API.post(`/builder-admin/${path}/${id}/incompatible`, data),
});

export const soapBaseAPI       = builderAPI('bases');
export const soapShapeAPI      = builderAPI('shapes');
export const soapColorAPI      = builderAPI('colors');
export const builderIngredientAPI = builderAPI('ingredients');
