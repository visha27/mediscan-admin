export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface Medicine {
  _id: string;
  name: string;
  genericName: string;
  composition: string;
  manufacturer: string;
  category: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Batch {
  _id: string;
  medicine: Medicine | { _id: string; name: string; genericName?: string; manufacturer?: string; category?: string };
  batchNumber: string;
  verificationCode: string;
  manufacturingDate: string;
  expiryDate: string;
  status: 'active' | 'recalled' | 'suspicious';
  scanCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Report {
  _id: string;
  user?: { _id?: string; name: string; email: string } | string;
  medicineName: string;
  batchNumber: string;
  storeName: string;
  description: string;
  imageUrl?: string;
  status: 'pending' | 'valid' | 'rejected';
  adminNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Alert {
  _id: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Stats {
  totalMedicines: number;
  totalBatches: number;
  totalUsers: number;
  totalScans: number;
  genuineScans: number;
  suspiciousScans: number;
  expiredScans: number;
  pendingReports: number;
}

export interface BackendStatsData {
  scans: {
    total: number;
    byResult: {
      genuine: number;
      suspicious: number;
      expired: number;
      not_found: number;
    };
  };
  medicines: {
    total: number;
  };
  batches: {
    total: number;
    byStatus: {
      active: number;
      recalled: number;
      suspicious: number;
    };
  };
  reports: {
    total: number;
    byStatus: {
      pending: number;
      valid: number;
      rejected: number;
    };
  };
  users: {
    total: number;
  };
  recentScans?: Array<{
    _id: string;
    scannedCode: string;
    result: string;
    createdAt: string;
    user?: { name: string; email: string };
    batch?: {
      batchNumber: string;
      medicine?: { name: string; manufacturer: string };
    };
  }>;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total?: number;
  page?: number;
  totalPages?: number;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthState {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
}
