import axios, { type AxiosInstance, type AxiosResponse } from 'axios';
import Cookies from 'js-cookie';
import sweetAlert from './sweetAlert';
import type { ApiResponse, ApiError } from '../types';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Create axios instance with default configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true, // Important for CORS with credentials
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

// Request interceptor to add authentication token
apiClient.interceptors.request.use(
  (config: any) => {
    const token = Cookies.get('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request details for debugging CORS issues
    if (import.meta.env.DEV) {
      console.log('🚀 API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
        withCredentials: config.withCredentials,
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

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    // Log successful responses for debugging
    if (import.meta.env.DEV) {
      console.log('✅ API Response:', {
        status: response.status,
        url: response.config.url,
        headers: response.headers
      });
    }
    return response;
  },
  (error: any) => {
    const apiError: ApiError = {
      message: 'An unexpected error occurred',
      status: 500,
    };

    // Log error details for debugging CORS issues
    if (import.meta.env.DEV) {
      console.error('❌ API Error:', {
        message: error.message,
        code: error.code,
        config: error.config,
        response: error.response?.data,
        status: error.response?.status
      });
    }

    if (error.response) {
      // Server responded with error status
      apiError.status = error.response.status;
      apiError.message = error.response.data?.error?.message || error.response.data?.message || 'Server error';
      apiError.code = error.response.data?.error?.code;
      apiError.details = error.response.data?.error?.details;

      // Handle authentication errors
      if (error.response.status === 401) {
        Cookies.remove('token');
        window.location.href = '/login';
        sweetAlert.toast.error('Session expired. Please login again.');
      }
    } else if (error.request) {
      // Network error - likely CORS issue
      console.error('🌐 Network Error Details:', error.request);
      apiError.message = 'Network error. Please check your connection.';
      
      // Check for CORS-specific errors
      if (error.code === 'ERR_NETWORK' || error.message.includes('CORS')) {
        console.error('🚫 CORS Error detected');
        apiError.message = 'CORS error. Please check if the server is running and configured correctly.';
      }
    } else {
      // Other error
      apiError.message = error.message || 'An unexpected error occurred';
    }

    return Promise.reject(apiError);
  }
);

// Generic API methods
export const api = {
  // GET request
  get: async <T = any>(url: string, params?: any): Promise<ApiResponse<T>> => {
    const response = await apiClient.get<ApiResponse<T>>(url, { params });
    return response.data;
  },

  // POST request
  post: async <T = any>(url: string, data?: any): Promise<ApiResponse<T>> => {
    const response = await apiClient.post<ApiResponse<T>>(url, data);
    return response.data;
  },

  // PUT request
  put: async <T = any>(url: string, data?: any): Promise<ApiResponse<T>> => {
    const response = await apiClient.put<ApiResponse<T>>(url, data);
    return response.data;
  },

  // DELETE request
  delete: async <T = any>(url: string): Promise<ApiResponse<T>> => {
    const response = await apiClient.delete<ApiResponse<T>>(url);
    return response.data;
  },

  // Upload file with FormData
  upload: async <T = any>(url: string, formData: FormData): Promise<ApiResponse<T>> => {
    const response = await apiClient.post<ApiResponse<T>>(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Download file
  download: async (url: string, filename?: string): Promise<void> => {
    const response = await apiClient.get(url, {
      responseType: 'blob',
    });
    
    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename || 'download';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  },
};

// API endpoint constants
export const endpoints = {
  // Authentication
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    me: '/auth/me',
  },

  // Admin
  admin: {
    pendingTeachers: '/admin/pending-teachers',
    approveTeacher: (id: string) => `/admin/approve-teacher/${id}`,
    rejectTeacher: (id: string) => `/admin/reject-teacher/${id}`,
    statistics: '/admin/statistics',
    users: '/admin/users',
    deleteUser: (id: string) => `/admin/users/${id}`,
    questionStatistics: '/admin/question-statistics',
  },

  // Teachers
  teachers: {
    register: '/teachers/register',
    status: '/teachers/status',
    pending: '/teachers/pending',
    details: (id: string) => `/teachers/${id}`,
    approval: (id: string) => `/teachers/${id}/approval`,
    quizResults: (quizId: string) => `/teachers/quiz-results/${quizId}`,
    studentQuizDetails: (quizId: string, studentId: string) => `/teachers/quiz-results/${quizId}/student/${studentId}`,
  },

  // Users
  users: {
    all: '/users',
    byId: (id: string) => `/users/${id}`,
    update: (id: string) => `/users/${id}`,
    changePassword: (id: string) => `/users/${id}/change-password`,
    delete: (id: string) => `/users/${id}`,
  },

  // Questions
  questions: {
    generate: '/questions/generate',
    approve: '/questions/approve',
    my: '/questions',
    byId: (id: string) => `/questions/${id}`,
    update: (id: string) => `/questions/${id}`,
    delete: (id: string) => `/questions/${id}`,
    pendingReview: '/questions/pending-review',
    approveOne: (id: string) => `/questions/${id}/approve`,
    reject: (id: string) => `/questions/${id}/reject`,
    approveMultiple: '/questions/approve-multiple',
  },

  // Quizzes
  quizzes: {
    create: '/quizzes',
    my: '/quizzes',
    byId: (id: string) => `/quizzes/${id}`,
    update: (id: string) => `/quizzes/${id}`,
    delete: (id: string) => `/quizzes/${id}`,
    join: '/quizzes/join',
    submit: (id: string) => `/quizzes/${id}/submit`,
    results: (id: string) => `/quizzes/${id}/results`,
    generateCode: (id: string) => `/quizzes/${id}/generate-code`,
    deactivate: (id: string) => `/quizzes/${id}/deactivate`,
    participants: (id: string) => `/quizzes/${id}/participants`,
    export: (id: string) => `/quizzes/${id}/export`,
  },

  // Students
  students: {
    joinQuiz: '/students/join-quiz',
    startQuiz: (quizId: string) => `/students/start-quiz/${quizId}`,
    submitAnswers: '/students/submit-answers',
    quizResults: (quizId: string) => `/students/quiz-results/${quizId}`,
    history: '/students/history',
    availableQuizzes: '/students/available-quizzes',
    joinedQuizzes: '/students/joined-quizzes',
    getQuiz: (quizId: string) => `/students/quiz/${quizId}`,
  },

  // Test
  test: {
    email: '/test/email',
    ping: '/test/ping',
    db: '/test/db',
  },
};

export default api;
