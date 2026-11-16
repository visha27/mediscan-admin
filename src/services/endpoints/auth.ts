import api from '../api/axios';
import { User } from '../../types';

export interface LoginResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: User;
  data?: {
    token: string;
    user: User;
  };
}

export const authApi = {
  login: async (email: string, password: string): Promise<{ token: string; user: User }> => {
    const response = await api.post<LoginResponse>('/auth/login', { email, password });
    const token = response.data.token || response.data.data?.token;
    const user = response.data.user || response.data.data?.user;
    if (!token || !user) {
      throw new Error(response.data.message || 'Login failed: missing token or user');
    }
    return { token, user };
  },

  getMe: async (): Promise<User> => {
    const response = await api.get<{ success: boolean; user: User }>('/auth/me');
    return response.data.user;
  },

  logout: () => {
    localStorage.removeItem('mediscan_admin_token');
    localStorage.removeItem('mediscan_admin_user');
  },
};
