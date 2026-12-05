import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'quiz_auth_token';
export const USER_STORAGE_KEY = 'quiz_auth_user';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      const requestUrl = error.config?.url || '';
      const isAuthEndpoint =
        requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

      if (!isAuthEndpoint) {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
        localStorage.removeItem('token');
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const getApiErrorMessage = (error) => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Kết nối tới máy chủ quá thời gian';
  }
  if (error?.message && !error.response) {
    return 'Không thể kết nối đến máy chủ';
  }
  return error?.message || 'Đã xảy ra lỗi. Vui lòng thử lại';
};

export const normalizeApiError = (error) => ({
  status: error?.response?.status || error?.status || 500,
  message: getApiErrorMessage(error),
  errors: error?.response?.data?.errors || error?.errors || null,
});

export default api;
