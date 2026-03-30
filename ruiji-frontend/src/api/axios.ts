import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

// Use environment variable if available, otherwise use relative path (for proxy)
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout for email sending
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach access token
api.interceptors.request.use((config) => {
  const { tokens } = useAuthStore.getState();
  if (tokens?.accessToken) {
    config.headers.Authorization = `Bearer ${tokens.accessToken}`;
  }
  return config;
});

// Response interceptor — handle 401 & auto-refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Skip retry for auth endpoints to avoid infinite loops
    const isAuthEndpoint = originalRequest.url?.includes('/auth/');
    
    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      const { tokens, setTokens, logout } = useAuthStore.getState();
      
      if (tokens?.refreshToken) {
        try {
          // Use the same base URL for refresh endpoint
          const refreshUrl = API_BASE_URL === '/api' 
            ? '/api/auth/refresh' 
            : `${API_BASE_URL}/auth/refresh`;
          
          console.log('🔄 Token expired, attempting refresh...');
          const res = await axios.post(refreshUrl, { refreshToken: tokens.refreshToken });
          
          console.log('✅ Token refreshed successfully');
          setTokens(res.data);
          originalRequest.headers.Authorization = `Bearer ${res.data.accessToken}`;
          
          // Retry the original request with new token
          return api(originalRequest);
        } catch (refreshError) {
          console.error('❌ Token refresh failed:', refreshError);
          logout();
          // Redirect to login page
          window.location.href = '/login';
        }
      } else {
        console.log('❌ No refresh token available, redirecting to login');
        logout();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
