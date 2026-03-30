import api from './axios';
import { mockApi } from './mockService';
import type { User, AuthTokens, LoginCredentials, CreateUserPayload, UpdateUserPayload, PaginatedResponse } from '@/types';

export interface SignUpCredentials {
  name: string;
  email: string;
  password: string;
}

// Enable mock mode - set to false when backend is ready
const USE_MOCK = false;

export const authApi = {
  // Login
  async login(credentials: LoginCredentials): Promise<{ user: User; accessToken: string; refreshToken: string }> {
    if (USE_MOCK) {
      console.log('📝 Using mock login');
      const result = await mockApi.auth.login(credentials);
      return {
        user: result.user,
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
      };
    }
    
    // Direct backend call - no fallback
    const response = await api.post('/auth/login', {
      email: credentials.email,
      password: credentials.password,
    });
    return response.data;
  },

  // Forgot password
  async forgotPassword(email: string): Promise<{ message: string }> {
    if (USE_MOCK) {
      return await mockApi.auth.forgotPassword(email);
    }
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Reset password
  async resetPassword(token: string, password: string): Promise<{ message: string }> {
    if (USE_MOCK) {
      return await mockApi.auth.resetPassword(token, password);
    }
    const response = await api.post('/auth/reset-password', { token, password });
    return response.data;
  },

  // Refresh token
  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    if (USE_MOCK) {
      return await mockApi.auth.refreshToken(refreshToken);
    }
    const response = await api.post('/auth/refresh', { refreshToken });
    return response.data;
  },

  // Logout
  async logout(refreshToken: string): Promise<{ message: string }> {
    if (USE_MOCK) {
      return { message: 'Logged out successfully' };
    }
    const response = await api.post('/auth/logout', { refreshToken });
    return response.data;
  },

  // Sign up (optional - not in mock)
  async signUp(credentials: SignUpCredentials): Promise<{ user: User; tokens: AuthTokens }> {
    if (USE_MOCK) {
      throw new Error('Sign up not available in mock mode');
    }
    const response = await api.post('/auth/sign-up', credentials);
    return response.data;
  },

  // Get current user
  async me(): Promise<User> {
    if (USE_MOCK) {
      // Return first mock user for demo
      const users = await mockApi.users.list();
      return users.data[0];
    }
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Update profile
  async updateProfile(data: { name?: string }): Promise<User> {
    const response = await api.put('/auth/me', data);
    return response.data;
  },

  // Delete my account
  async deleteMyAccount(): Promise<{ message: string }> {
    const response = await api.delete('/auth/me');
    return response.data;
  },

  // Change password
  async changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const response = await api.put('/auth/me', { currentPassword, newPassword });
    return response.data;
  },
};

export const usersApi = {
  // Get all users (Admin only)
  async list(params?: { page?: number; limit?: number; search?: string; role?: string }): Promise<PaginatedResponse<User>> {
    if (USE_MOCK) {
      return await mockApi.users.list(params as any);
    }
    const response = await api.get('/users', { params });
    return response.data;
  },

  // Create user (Admin only)
  async create(payload: CreateUserPayload): Promise<User> {
    if (USE_MOCK) {
      return await mockApi.users.create(payload);
    }
    const response = await api.post('/users', payload);
    return response.data;
  },

  // Get user by ID (Admin only)
  async getById(id: string): Promise<User> {
    if (USE_MOCK) {
      const users = await mockApi.users.list();
      return users.data.find(u => u.id === id) || ({} as User);
    }
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  // Update user (Admin only)
  async update(id: string, payload: UpdateUserPayload): Promise<User> {
    if (USE_MOCK) {
      return await mockApi.users.update(id, payload);
    }
    const response = await api.put(`/users/${id}`, payload);
    return response.data;
  },

  // Delete user (Admin only)
  async delete(id: string): Promise<{ message: string }> {
    if (USE_MOCK) {
      await mockApi.users.delete(id);
      return { message: 'User deleted' };
    }
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  // Change user role (Admin only)
  async changeRole(id: string, role: string): Promise<User> {
    if (USE_MOCK) {
      // Simple mock implementation
      const users = await mockApi.users.list();
      return users.data[0];
    }
    const response = await api.put(`/users/${id}/role`, { role });
    return response.data;
  },
};
