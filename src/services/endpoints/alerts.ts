import api from '../api/axios';
import { ApiResponse, Alert } from '../../types';

export interface AlertInput {
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  isActive?: boolean;
}

export const alertApi = {
  getAll: async (): Promise<ApiResponse<Alert[]>> => {
    const response = await api.get<ApiResponse<Alert[]>>('/admin/alerts');
    return response.data;
  },

  create: async (data: AlertInput): Promise<ApiResponse<Alert>> => {
    const response = await api.post<ApiResponse<Alert>>('/admin/alerts', data);
    return response.data;
  },

  update: async (id: string, data: Partial<AlertInput>): Promise<ApiResponse<Alert>> => {
    const response = await api.put<ApiResponse<Alert>>(`/admin/alerts/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`/admin/alerts/${id}`);
    return response.data;
  },
};
