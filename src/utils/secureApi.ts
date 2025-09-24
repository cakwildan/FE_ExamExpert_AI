/**
 * Frontend API Client dengan konfigurasi CORS yang tepat
 * Khusus untuk ExamExpert-AI
 */

import axios, { type AxiosInstance, type AxiosResponse, type AxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import sweetAlert from './sweetAlert';
import type { ApiResponse, ApiError } from '../types';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://your-backend-url.com/api';

// Create axios instance with secure configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true, // PENTING: Untuk mengirim cookies dan headers authorization
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    // Tambahan header untuk identifikasi client
    'X-Client-Version': '1.0.0',
    'X-Client-Type': 'web-frontend'
  },
});

// Request interceptor untuk menambahkan token dan header keamanan
apiClient.interceptors.request.use(
  (config: any) => {
    // Tambahkan token dari cookies
    const token = Cookies.get('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Tambahkan API key jika tersedia (untuk keamanan extra)
    const apiKey = import.meta.env.VITE_API_KEY;
    if (apiKey) {
      config.headers['X-API-Key'] = apiKey;
    }

    // Log request untuk debugging (hanya di development)
    if (import.meta.env.DEV) {
      console.log('🚀 API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
        headers: config.headers
      });
    }

    return config;
  },
  (error: any) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor untuk error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    // Log response untuk debugging (hanya di development)
    if (import.meta.env.DEV) {
      console.log('✅ API Response:', {
        status: response.status,
        url: response.config.url,
        data: response.data
      });
    }
    return response;
  },
  (error: any) => {
    const apiError: ApiError = {
      message: 'An unexpected error occurred',
      status: 500,
    };

    if (error.response) {
      // Server responded with error status
      apiError.status = error.response.status;
      apiError.message = error.response.data?.error?.message || error.response.data?.message || 'Server error';
      apiError.code = error.response.data?.error?.code;
      apiError.details = error.response.data?.error?.details;

      // Handle CORS errors specifically
      if (error.response.status === 403 && error.response.data?.error?.code === 'INVALID_REQUEST_SOURCE') {
        console.error('🚫 CORS Error: Request blocked by server');
        sweetAlert.toast.error('Access denied: Invalid request source. Please check your network connection.');
      }
      // Handle authentication errors
      else if (error.response.status === 401) {
        console.error('🔐 Authentication error');
        Cookies.remove('token');
        Cookies.remove('refreshToken');
        Cookies.remove('user');
        window.location.href = '/login';
      }
      // Handle rate limiting
      else if (error.response.status === 429) {
        console.error('⏰ Rate limit exceeded');
        sweetAlert.toast.error('Too many requests. Please wait a moment before trying again.');
      }
      // Handle server errors
      else if (error.response.status >= 500) {
        console.error('🔥 Server error:', apiError.message);
        sweetAlert.toast.error('Server error. Please try again later.');
      }
      // Handle client errors
      else if (error.response.status >= 400) {
        console.error('⚠️ Client error:', apiError.message);
        if (!error.config?.skipErrorToast) {
          sweetAlert.toast.error(apiError.message);
        }
      }
    } else if (error.request) {
      // Network error or no response from server
      console.error('🌐 Network error:', error.request);
      apiError.message = 'Network error. Please check your internet connection.';
      apiError.status = 0;
      
      // Check if it's a CORS error
      if (error.code === 'ERR_NETWORK' || error.message.includes('CORS')) {
        apiError.message = 'Connection blocked. Please check if the server is running and CORS is configured correctly.';
        console.error('🚫 Possible CORS issue detected');
      }
      
      if (!error.config?.skipErrorToast) {
        sweetAlert.toast.error(apiError.message);
      }
    } else {
      // Request setup error
      console.error('⚙️ Request setup error:', error.message);
      apiError.message = error.message;
      if (!error.config?.skipErrorToast) {
        sweetAlert.toast.error('Request setup error. Please try again.');
      }
    }

    return Promise.reject(apiError);
  }
);

// Utility function untuk retry request jika gagal karena CORS
const retryWithCors = async (requestFn: () => Promise<any>, maxRetries = 3): Promise<any> => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await requestFn();
    } catch (error: any) {
      if (error.status === 0 || error.message.includes('CORS') || error.message.includes('Network')) {
        console.log(`🔄 Retry attempt ${i + 1}/${maxRetries} for CORS/Network error`);
        if (i === maxRetries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1))); // Exponential backoff
      } else {
        throw error;
      }
    }
  }
};

// Enhanced API methods dengan retry mechanism
export const api = {
  // GET request
  get: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return retryWithCors(() => apiClient.get<T>(url, config));
  },

  // POST request
  post: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return retryWithCors(() => apiClient.post<T>(url, data, config));
  },

  // PUT request
  put: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return retryWithCors(() => apiClient.put<T>(url, data, config));
  },

  // DELETE request
  delete: async <T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return retryWithCors(() => apiClient.delete<T>(url, config));
  },

  // PATCH request
  patch: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> => {
    return retryWithCors(() => apiClient.patch<T>(url, data, config));
  },

  // Upload file
  upload: async <T = any>(url: string, formData: FormData, onUploadProgress?: (progressEvent: any) => void): Promise<AxiosResponse<T>> => {
    return retryWithCors(() => apiClient.post<T>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    }));
  },
};

// Test connection function
export const testConnection = async (): Promise<boolean> => {
  try {
    const response = await api.get('/');
    return response.status === 200;
  } catch (error) {
    console.error('🔌 Connection test failed:', error);
    return false;
  }
};

// Get API base URL
export const getApiBaseUrl = (): string => {
  return API_BASE_URL;
};

export default apiClient;
