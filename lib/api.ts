import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { supabase } from './supabase';
import { API_URL } from '../constants/config';
import { Alert } from 'react-native';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// Request interceptor
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.access_token) {
        config.headers.Authorization = `Bearer ${session.access_token}`;
      }
      
      console.log('API Request:', {
        url: config.url,
        method: config.method,
        hasAuth: !!config.headers.Authorization,
      });
      
      return config;
    } catch (error) {
      console.error('Request interceptor error:', error);
      return Promise.reject(error);
    }
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', {
      url: response.config.url,
      status: response.status,
    });
    return response;
  },
  async (error: AxiosError) => {
    console.error('API Error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
      data: error.response?.data,
    });

    // Handle specific error cases
    if (error.code === 'ECONNABORTED') {
      Alert.alert('Request Timeout', 'The request took too long. Please try again.');
    } else if (error.message === 'Network Error') {
      Alert.alert(
        'Network Error',
        'Unable to connect to the server. Please check your internet connection and API URL configuration.'
      );
    } else if (error.response?.status === 401) {
      // Unauthorized - might need to refresh token or re-login
      console.log('Unauthorized request - user may need to login again');
    } else if (error.response?.status === 500) {
      Alert.alert('Server Error', 'Something went wrong on the server. Please try again later.');
    }

    return Promise.reject(error);
  }
);

export default api;