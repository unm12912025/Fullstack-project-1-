/**
 * API Service
 * Handles all backend API calls for LUXE E-Commerce
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Helper to get auth token
const getToken = () => localStorage.getItem('luxe_token');

// Helper for API requests
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  // Add auth token if available
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// ==================== AUTH API ====================

export const authAPI = {
  register: (userData) => apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),

  login: (credentials) => apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),

  getProfile: () => apiRequest('/auth/profile'),

  updateProfile: (data) => apiRequest('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  changePassword: (data) => apiRequest('/auth/change-password', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  addAddress: (address) => apiRequest('/auth/addresses', {
    method: 'POST',
    body: JSON.stringify(address),
  }),

  getWishlist: () => apiRequest('/auth/wishlist'),

  toggleWishlist: (productId) => apiRequest(`/auth/wishlist/${productId}`, {
    method: 'POST',
  }),
};

// ==================== PRODUCTS API ====================

export const productAPI = {
  getProducts: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/products?${queryString}`);
  },

  getProduct: (id) => apiRequest(`/products/${id}`),

  getFeatured: () => apiRequest('/products/featured'),

  getByCategory: (category, params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/products/category/${category}?${queryString}`);
  },

  search: (query, params = {}) => {
    const queryString = new URLSearchParams({ q: query, ...params }).toString();
    return apiRequest(`/products/search?${queryString}`);
  },

  addReview: (productId, review) => apiRequest(`/products/${productId}/reviews`, {
    method: 'POST',
    body: JSON.stringify(review),
  }),
};

// ==================== CART API ====================

export const cartAPI = {
  getCart: () => apiRequest('/cart'),

  addItem: (productId, quantity = 1, variant = null) => apiRequest('/cart/items', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity, variant }),
  }),

  updateItem: (itemId, quantity) => apiRequest(`/cart/items/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  }),

  removeItem: (itemId) => apiRequest(`/cart/items/${itemId}`, {
    method: 'DELETE',
  }),

  clearCart: () => apiRequest('/cart', {
    method: 'DELETE',
  }),

  applyCoupon: (code) => apiRequest('/cart/coupon', {
    method: 'POST',
    body: JSON.stringify({ code }),
  }),

  removeCoupon: () => apiRequest('/cart/coupon', {
    method: 'DELETE',
  }),

  validateCart: () => apiRequest('/cart/validate', {
    method: 'POST',
  }),
};

// ==================== ORDERS API ====================

export const orderAPI = {
  createOrder: (orderData) => apiRequest('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  }),

  getOrders: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/orders?${queryString}`);
  },

  getOrder: (id) => apiRequest(`/orders/${id}`),

  cancelOrder: (id, reason) => apiRequest(`/orders/${id}/cancel`, {
    method: 'PUT',
    body: JSON.stringify({ reason }),
  }),

  getTracking: (id) => apiRequest(`/orders/${id}/tracking`),
};

export default apiRequest;
