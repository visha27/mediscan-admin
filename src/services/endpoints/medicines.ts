import api from '../api/axios';
import { ApiResponse, PaginatedResponse, Medicine } from '../../types';

export interface MedicineInput {
  name: string;
  genericName: string;
  composition: string;
  manufacturer: string;
  category: string;
  description?: string;
  isActive?: boolean;
}

export const medicineApi = {
  getAll: async (page = 1, limit = 10, search = ''): Promise<PaginatedResponse<Medicine>> => {
    const response = await api.get<PaginatedResponse<Medicine>>('/admin/medicines', {
      params: { page, limit, search: search || undefined },
    });
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Medicine>> => {
    const response = await api.get<ApiResponse<Medicine>>(`/medicines/${id}`);
    return response.data;
  },

  create: async (data: MedicineInput): Promise<ApiResponse<Medicine>> => {
    const response = await api.post<ApiResponse<Medicine>>('/admin/medicines', data);
    return response.data;
  },

  update: async (id: string, data: Partial<MedicineInput>): Promise<ApiResponse<Medicine>> => {
    const response = await api.put<ApiResponse<Medicine>>(`/admin/medicines/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete<ApiResponse<null>>(`/admin/medicines/${id}`);
    return response.data;
  },

  bulkCreate: async (count = 500): Promise<ApiResponse<{ inserted: number }>> => {
    const response = await api.post<ApiResponse<{ inserted: number }>>('/admin/medicines/bulk', null, {
      params: { count },
    });
    return response.data;
  },
};
