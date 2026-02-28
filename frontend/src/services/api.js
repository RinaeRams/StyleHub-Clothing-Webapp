const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  // Auth
  register: async (userData) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registration failed');
    return data;
  },

  login: async (credentials) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    return data;
  },

  getMe: async () => {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  // Categories
  getCategories: async () => {
    const res = await fetch(`${API_BASE_URL}/categories`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  // Products
  getProducts: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const res = await fetch(`${API_BASE_URL}/products?${queryParams}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  getFeaturedProducts: async () => {
    const res = await fetch(`${API_BASE_URL}/products/featured`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  getProduct: async (slug) => {
    const res = await fetch(`${API_BASE_URL}/products/${slug}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  // Promotions
  getPromotions: async () => {
    const res = await fetch(`${API_BASE_URL}/promotions`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  validatePromoCode: async (code) => {
    const res = await fetch(`${API_BASE_URL}/promotions/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  // Orders
  createOrder: async (orderData) => {
    const res = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(orderData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  getOrders: async () => {
    const res = await fetch(`${API_BASE_URL}/orders`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },

  getOrder: async (id) => {
    const res = await fetch(`${API_BASE_URL}/orders/${id}`, {
      headers: getAuthHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  },
};
