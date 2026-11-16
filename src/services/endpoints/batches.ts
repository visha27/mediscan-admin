import api from '../api/axios';
import { ApiResponse, PaginatedResponse, Batch } from '../../types';

export interface BatchInput {
  medicine: string;
  batchNumber: string;
  verificationCode: string;
  manufacturingDate: string;
  expiryDate: string;
  status?: 'active' | 'recalled' | 'suspicious';
}

export const batchApi = {
  getAll: async (page = 1, limit = 10, status?: string, search?: string): Promise<PaginatedResponse<Batch>> => {
    const response = await api.get<PaginatedResponse<Batch>>('/admin/batches', {
      params: { page, limit, status: status || undefined, search: search || undefined },
    });
    return response.data;
  },

  create: async (data: BatchInput): Promise<ApiResponse<Batch>> => {
    const response = await api.post<ApiResponse<Batch>>('/admin/batches', data);
    return response.data;
  },

  update: async (id: string, data: Partial<BatchInput>): Promise<ApiResponse<Batch>> => {
    const response = await api.put<ApiResponse<Batch>>(`/admin/batches/${id}`, data);
    return response.data;
  },

  updateStatus: async (id: string, status: 'active' | 'recalled' | 'suspicious'): Promise<ApiResponse<Batch>> => {
    const response = await api.patch<ApiResponse<Batch>>(`/admin/batches/${id}/status`, { status });
    return response.data;
  },
};
