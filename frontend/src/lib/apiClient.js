import axios from 'axios';

// Same origin by default: the backend serves the site and the API. In development Vite proxies /api.
export const BASE_URL = import.meta.env.VITE_API_URL || '/api';
export const ADMIN_TOKEN_KEY = 'rv_admin_token';
export const CLIENT_TOKEN_KEY = 'rv_client_token';
export const PARTNER_TOKEN_KEY = 'rv_partner_token';

export const publicApi = axios.create({ baseURL: BASE_URL });

function createAuthedApi(tokenKey, loginPath) {
  const instance = axios.create({ baseURL: BASE_URL });

  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem(tokenKey);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error?.response?.status === 401) {
        localStorage.removeItem(tokenKey);
        if (window.location.pathname !== loginPath) {
          window.location.href = loginPath;
        }
      }
      return Promise.reject(error);
    }
  );

  return instance;
}

export const adminApi = createAuthedApi(ADMIN_TOKEN_KEY, '/admin/login');
export const clientApi = createAuthedApi(CLIENT_TOKEN_KEY, '/client/login');
export const partnerApi = createAuthedApi(PARTNER_TOKEN_KEY, '/partner/login');
