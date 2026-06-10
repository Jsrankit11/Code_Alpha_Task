import axios from 'axios';

const API = axios.create({
  baseURL: '', // Proxied through Vite server setup to avoid hardcoding hosts
});

// Automatically inject JWT token into the headers
API.interceptors.request.use(
  (config) => {
    const userInfo = localStorage.getItem('userInfo')
      ? JSON.parse(localStorage.getItem('userInfo'))
      : null;

    if (userInfo && userInfo.token) {
      config.headers.Authorization = `Bearer ${userInfo.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Automatically handle 401 responses (expired/invalid sessions)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('userInfo');
      // Force reload to login page
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default API;
