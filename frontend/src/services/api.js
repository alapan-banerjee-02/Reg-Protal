import axios from 'axios';

// In production (Docker): VITE_API_URL=/api  → requests go through Nginx proxy → backend
// In development:         VITE_API_URL=http://localhost:8080/api  → direct to backend
//                         OR Vite dev proxy forwards /api/* to http://localhost:8080
const apiUrl = import.meta.env.VITE_API_URL || '/api';
const baseURL = apiUrl.endsWith('/api')
  ? apiUrl
  : apiUrl.endsWith('/')
  ? apiUrl.slice(0, -1) + '/api'
  : apiUrl + '/api';

const API = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to inject JWT bearer token
API.interceptors.request.use(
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

// Response interceptor to intercept 401 Unauthorized errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Avoid redirect loops if already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login?session=expired';
      }
    }
    return Promise.reject(error);
  }
);

export default API;
