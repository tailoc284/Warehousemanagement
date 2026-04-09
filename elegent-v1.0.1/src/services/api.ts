import axios from 'axios';

export const API_BASE_URL = 'http://localhost:5175/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle 401/403
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/authentication/login';
    }
    return Promise.reject(error);
  }
);

export const productApi = {
  getAll: () => api.get('/Products?pageSize=1000'),
  getById: (id: number) => api.get(`/Products/${id}`),
  getTrash: () => api.get('/Products/trash'),
  create: (data: any) => api.post('/Products', data),
  update: (id: number, data: any) => api.put(`/Products/${id}`, data),
  restore: (id: number) => api.put(`/Products/${id}/restore`),
  delete: (id: number) => api.delete(`/Products/${id}`),
  forceDelete: (id: number) => api.delete(`/Products/${id}/force`),
};

export const categoryApi = {
  getAll: () => api.get('/Categories'),
  getById: (id: number) => api.get(`/Categories/${id}`),
  getTrash: () => api.get('/Categories/trash'),
  create: (data: any) => api.post('/Categories', data),
  update: (id: number, data: any) => api.put(`/Categories/${id}`, data),
  restore: (id: number) => api.put(`/Categories/${id}/restore`),
  delete: (id: number) => api.delete(`/Categories/${id}`),
  forceDelete: (id: number) => api.delete(`/Categories/${id}/force`),
};

export const supplierApi = {
  getAll: () => api.get('/Suppliers'),
  getById: (id: number) => api.get(`/Suppliers/${id}`),
  getTrash: () => api.get('/Suppliers/trash'),
  create: (data: any) => api.post('/Suppliers', data),
  update: (id: number, data: any) => api.put(`/Suppliers/${id}`, data),
  restore: (id: number) => api.put(`/Suppliers/${id}/restore`),
  delete: (id: number) => api.delete(`/Suppliers/${id}`),
  forceDelete: (id: number) => api.delete(`/Suppliers/${id}/force`),
};

export const inventoryApi = {
  getAll: () => api.get('/Inventories'),
  getById: (id: number) => api.get(`/Inventories/${id}`),
  getTrash: () => api.get('/Inventories/trash'),
  create: (data: any) => api.post('/Inventories', data),
  update: (id: number, data: any) => api.put(`/Inventories/${id}`, data),
  restore: (id: number) => api.put(`/Inventories/${id}/restore`),
  delete: (id: number) => api.delete(`/Inventories/${id}`),
  forceDelete: (id: number) => api.delete(`/Inventories/${id}/force`),
};

export const orderApi = {
  getAll: () => api.get('/Orders'),
  getById: (id: number) => api.get(`/Orders/${id}`),
  getTrash: () => api.get('/Orders/trash'),
  create: (data: any) => api.post('/Orders', data),
  update: (id: number, data: any) => api.put(`/Orders/${id}`, data),
  restore: (id: number) => api.put(`/Orders/${id}/restore`),
  delete: (id: number) => api.delete(`/Orders/${id}`),
  forceDelete: (id: number) => api.delete(`/Orders/${id}/force`),
};

export const userApi = {
  getAll: () => api.get('/Users'),
  getById: (id: number) => api.get(`/Users/${id}`),
  getTrash: () => api.get('/Users/trash'),
  create: (data: any) => api.post('/Users', data),
  update: (id: number, data: any) => api.put(`/Users/${id}`, data),
  restore: (id: number) => api.put(`/Users/${id}/restore`),
  delete: (id: number) => api.delete(`/Users/${id}`),
  forceDelete: (id: number) => api.delete(`/Users/${id}/force`),
};

export const roleApi = {
  getAll: () => api.get('/Roles'),
  getById: (id: number) => api.get(`/Roles/${id}`),
  getTrash: () => api.get('/Roles/trash'),
  create: (data: any) => api.post('/Roles', data),
  update: (id: number, data: any) => api.put(`/Roles/${id}`, data),
  restore: (id: number) => api.put(`/Roles/${id}/restore`),
  delete: (id: number) => api.delete(`/Roles/${id}`),
  forceDelete: (id: number) => api.delete(`/Roles/${id}/force`),
};

export const orderDetailApi = {
  getAll: () => api.get('/OrderDetails'),
  getById: (id: number) => api.get(`/OrderDetails/${id}`),
  getByOrder: (orderId: number) => api.get(`/OrderDetails/order/${orderId}`),
  create: (data: any) => api.post('/OrderDetails', data),
  update: (id: number, data: any) => api.put(`/OrderDetails/${id}`, data),
  delete: (id: number) => api.delete(`/OrderDetails/${id}`),
};

export const bannerApi = {
  getAll: () => api.get('/Banners'),
  getById: (id: number) => api.get(`/Banners/${id}`),
  getTrash: () => api.get('/Banners/trash'),
  create: (data: any) => api.post('/Banners', data),
  update: (id: number, data: any) => api.put(`/Banners/${id}`, data),
  restore: (id: number) => api.put(`/Banners/${id}/restore`),
  delete: (id: number) => api.delete(`/Banners/${id}`),
  forceDelete: (id: number) => api.delete(`/Banners/${id}/force`),
};

export const couponApi = {
  getAll: () => api.get('/Coupons'),
  getById: (id: number) => api.get(`/Coupons/${id}`),
  create: (data: any) => api.post('/Coupons', data),
  update: (id: number, data: any) => api.put(`/Coupons/${id}`, data),
  delete: (id: number) => api.delete(`/Coupons/${id}`),
};

export const dashboardApi = {
  getStats: (startDate?: string, endDate?: string) => 
    api.get('/Dashboard/stats', { params: { startDate, endDate } }),
};

export const productVariantApi = {
  getAll: () => api.get('/ProductVariants'),
  getById: (id: number) => api.get(`/ProductVariants/${id}`),
  create: (data: any) => api.post('/ProductVariants', data),
  update: (id: number, data: any) => api.put(`/ProductVariants/${id}`, data),
  delete: (id: number) => api.delete(`/ProductVariants/${id}`),
};

export const attributeColorApi = {
  getAll: () => api.get('/AttributeColors'),
  getById: (id: number) => api.get(`/AttributeColors/${id}`),
  create: (data: any) => api.post('/AttributeColors', data),
  update: (id: number, data: any) => api.put(`/AttributeColors/${id}`, data),
  delete: (id: number) => api.delete(`/AttributeColors/${id}`),
};

export const attributeSizeApi = {
  getAll: () => api.get('/AttributeSizes'),
  getById: (id: number) => api.get(`/AttributeSizes/${id}`),
  create: (data: any) => api.post('/AttributeSizes', data),
  update: (id: number, data: any) => api.put(`/AttributeSizes/${id}`, data),
  delete: (id: number) => api.delete(`/AttributeSizes/${id}`),
};

export const colorApi = {
  getAll: () => api.get('/AttributeColors'),
  create: (data: any) => api.post('/AttributeColors', data),
  update: (id: number, data: any) => api.put(`/AttributeColors/${id}`, data),
  delete: (id: number) => api.delete(`/AttributeColors/${id}`),
};

export const sizeApi = {
  getAll: () => api.get('/AttributeSizes'),
  create: (data: any) => api.post('/AttributeSizes', data),
  update: (id: number, data: any) => api.put(`/AttributeSizes/${id}`, data),
  delete: (id: number) => api.delete(`/AttributeSizes/${id}`),
};

export const cartApi = {
  getAll: () => api.get('/CartItems/all'),
  create: (data: any) => api.post('/CartItems/admin', data),
  update: (id: number, data: any) => api.put(`/CartItems/admin/${id}`, data),
  delete: (id: number) => api.delete(`/CartItems/admin/${id}`),
};

export const authApi = {
  login: (data: any) => api.post('/Users/login', data),
  register: (data: any) => api.post('/Users/register', data),
};

export const contactApi = {
  getAll: () => api.get('/Contacts'),
  getById: (id: number) => api.get(`/Contacts/${id}`),
  create: (data: any) => api.post('/Contacts', data),
  update: (id: number, data: any) => api.put(`/Contacts/${id}`, data),
  delete: (id: number) => api.delete(`/Contacts/${id}`),
};

export default api;
