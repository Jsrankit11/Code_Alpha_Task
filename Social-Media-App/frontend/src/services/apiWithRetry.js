import axios from 'axios';

const createAxiosInstance = () => {
  const instance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
    timeout: 10000, // 10 second timeout
  });

  // Request interceptor
  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Add custom retry counter
      config.retryCount = config.retryCount || 0;

      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response interceptor with retry logic
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const config = error.config;

      // Don't retry for certain status codes
      if (error.response && [400, 401, 403, 404].includes(error.response.status)) {
        if (error.response.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      // Retry logic
      if (!config || config.retryCount >= 3) {
        return Promise.reject(error);
      }

      config.retryCount += 1;

      // Exponential backoff
      const delay = Math.pow(2, config.retryCount) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));

      return instance(config);
    }
  );

  return instance;
};

export const api = createAxiosInstance();

// Error mapping utility
export const mapNetworkError = (error) => {
  if (!error.response) {
    // Network error or timeout
    if (error.code === 'ECONNABORTED') {
      return {
        type: 'timeout',
        message: 'Request timeout. Please check your internet connection.',
        statusCode: null,
      };
    }

    return {
      type: 'network',
      message: 'Network error. Please check your internet connection.',
      statusCode: null,
    };
  }

  // Server error
  const status = error.response.status;
  const errorMessages = {
    400: 'Bad request. Please check your input.',
    401: 'Unauthorized. Please log in again.',
    403: 'Forbidden. You don\'t have permission.',
    404: 'Not found. The resource doesn\'t exist.',
    429: 'Too many requests. Please wait a moment.',
    500: 'Server error. Please try again later.',
    502: 'Bad gateway. Server is unavailable.',
    503: 'Service unavailable. Please try again later.',
  };

  return {
    type: 'server',
    message: errorMessages[status] || 'Server error. Please try again.',
    statusCode: status,
  };
};

export default api;
