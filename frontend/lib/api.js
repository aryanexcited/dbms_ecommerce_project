import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      if (typeof window !== 'undefined') {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          try {
            const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
            localStorage.setItem('accessToken', data.accessToken);
            localStorage.setItem('refreshToken', data.refreshToken);
            originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
            return api(originalRequest);
          } catch (refreshError) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }
        }
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth functions
export const login = (email, password) => api.post('/auth/login', { email, password });
export const register = (userData) => api.post('/auth/register', userData);
export const refreshToken = (refreshToken) => api.post('/auth/refresh', { refreshToken });
export const getProfile = () => api.get('/auth/profile');

// Product functions
export const getProducts = (filters) => api.get('/products', { params: filters });
export const getProduct = (id) => api.get(`/products/${id}`);
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const getStoreInventory = () => api.get('/products/store/inventory');
export const updateInventory = (id, data) => api.put(`/products/${id}/inventory`, data);
export const getCategories = () => api.get('/products/categories/list');
export const createCategory = (name) => api.post('/products/categories', { name });

// Order functions
export const createOrder = (data) => api.post('/orders', data);
export const getUserOrders = () => api.get('/orders/my-orders');
export const getOrder = (id) => api.get(`/orders/${id}`);
export const getStoreOrders = () => api.get('/orders/store-orders');
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}/status`, { status });
export const getAllOrders = (filters) => api.get('/orders/all', { params: filters });
export const getAnalytics = () => api.get('/orders/analytics');
export const getManagerAnalytics = () => api.get('/orders/analytics');
export const getDetailedAnalytics = () => api.get('/orders/analytics/detailed');

// Cart functions
export const getCart = () => api.get('/cart');
export const addToCart = (productId, quantity = 1) => api.post('/cart/add', { productId, quantity });
export const updateCartItem = (productId, quantity) => api.put('/cart/update', { productId, quantity });
export const removeFromCart = (productId) => api.delete(`/cart/remove/${productId}`);
export const clearCart = () => api.delete('/cart/clear');

// Search and alerts
export const searchProducts = (query) => api.get('/products', { params: { search: query } });
export const getLowStockAlerts = () => api.get('/products/alerts/low-stock');

export default api;
