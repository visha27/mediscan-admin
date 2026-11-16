import api from '../api/axios';
import { ApiResponse, BackendStatsData, Stats } from '../../types';

export const statsApi = {
  getStats: async (): Promise<{ stats: Stats; raw: BackendStatsData }> => {
    const response = await api.get<ApiResponse<BackendStatsData>>('/admin/stats');
    const raw = response.data.data;
    const stats: Stats = {
      totalMedicines: raw?.medicines?.total ?? 0,
      totalBatches: raw?.batches?.total ?? 0,
      totalUsers: raw?.users?.total ?? 0,
      totalScans: raw?.scans?.total ?? 0,
      genuineScans: raw?.scans?.byResult?.genuine ?? 0,
      suspiciousScans: raw?.scans?.byResult?.suspicious ?? 0,
      expiredScans: raw?.scans?.byResult?.expired ?? 0,
      pendingReports: raw?.reports?.byStatus?.pending ?? 0,
    };
    return { stats, raw };
  },
};
