import api from '../api/axios';
import { ApiResponse, PaginatedResponse, Report } from '../../types';

export const reportApi = {
  getAll: async (page = 1, limit = 10, status?: string): Promise<PaginatedResponse<Report>> => {
    const response = await api.get<PaginatedResponse<Report>>('/admin/reports', {
      params: { page, limit, status: status || undefined },
    });
    return response.data;
  },

  updateStatus: async (id: string, status: 'pending' | 'valid' | 'rejected', adminNotes?: string): Promise<ApiResponse<Report>> => {
    const response = await api.patch<ApiResponse<Report>>(`/admin/reports/${id}/status`, {
      status,
      adminNotes,
    });
    return response.data;
  },
};
