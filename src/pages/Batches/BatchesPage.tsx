import React, { useEffect, useState, useCallback } from 'react';
import {
  Package,
  Plus,
  Search,
  Edit2,
  AlertOctagon,
  CheckCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { Batch } from '../../types';
import { batchApi } from '../../services/endpoints/batches';
import { BatchForm } from './BatchForm';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { formatDate } from '../../utils/formatters';

export const BatchesPage: React.FC = () => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);

  // Status Change Dialog state
  const [statusDialog, setStatusDialog] = useState<{
    isOpen: boolean;
    batch: Batch | null;
    targetStatus: 'active' | 'recalled' | 'suspicious';
    title: string;
    message: string;
    variant: 'primary' | 'danger' | 'secondary';
  }>({
    isOpen: false,
    batch: null,
    targetStatus: 'active',
    title: '',
    message: '',
    variant: 'danger',
  });
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchBatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await batchApi.getAll(page, 10, statusFilter || undefined, debouncedSearch);
      setBatches(response.data || []);
      const pagination = response.pagination || {
        total: response.total ?? (response.data?.length || 0),
        page: response.page ?? 1,
        totalPages: response.totalPages ?? 1,
      };
      setTotalPages(pagination.totalPages || 1);
      setTotalCount(pagination.total || 0);
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      setError(errObj.message || 'Failed to fetch batches.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, debouncedSearch]);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  const handleEdit = (batch: Batch) => {
    setSelectedBatch(batch);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setSelectedBatch(null);
    setIsFormOpen(true);
  };

  const triggerStatusChange = (
    batch: Batch,
    targetStatus: 'active' | 'recalled' | 'suspicious'
  ) => {
    let title = '';
    let message = '';
    let variant: 'primary' | 'danger' | 'secondary' = 'danger';

    if (targetStatus === 'recalled') {
      title = 'Issue Batch Recall';
      message = `Are you sure you want to RECALL batch "${batch.batchNumber}"? Any consumer scanning this code will receive a high-risk recall warning.`;
      variant = 'danger';
    } else if (targetStatus === 'suspicious') {
      title = 'Flag Batch as Suspicious';
      message = `Flag batch "${batch.batchNumber}" as suspicious? Consumers will be notified to avoid consuming this item pending review.`;
      variant = 'secondary';
    } else {
      title = 'Restore Batch to Active';
      message = `Reinstate batch "${batch.batchNumber}" as active and safe for consumer verification?`;
      variant = 'primary';
    }

    setStatusDialog({
      isOpen: true,
      batch,
      targetStatus,
      title,
      message,
      variant,
    });
  };

  const handleStatusConfirm = async () => {
    if (!statusDialog.batch) return;
    setIsUpdatingStatus(true);
    try {
      await batchApi.updateStatus(statusDialog.batch._id, statusDialog.targetStatus);
      setStatusDialog((prev) => ({ ...prev, isOpen: false, batch: null }));
      fetchBatches();
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } }; message?: string };
      alert(errObj.response?.data?.message || errObj.message || 'Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Package className="text-emerald-600" size={24} /> Batches
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage pharmaceutical production batches and recall status ({totalCount} total)
          </p>
        </div>
        <Button onClick={handleCreate} className="shadow-sm">
          <Plus size={16} className="mr-1.5" /> Register Batch
        </Button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search batch number or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 placeholder-slate-400"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-44 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-white"
          >
            <option value="">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="recalled">Recalled</option>
            <option value="suspicious">Suspicious</option>
          </select>
        </div>

        <Button variant="outline" size="sm" onClick={fetchBatches} disabled={loading}>
          <RefreshCw size={14} className={`mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertOctagon size={18} />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={fetchBatches}>
            Retry
          </Button>
        </div>
      )}

      {/* Table & Content */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <Spinner size="lg" />
            <p className="text-sm text-slate-500">Loading batch records...</p>
          </div>
        ) : batches.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Package size={24} />
            </div>
            <h3 className="text-base font-semibold text-slate-800">No batches found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              {search || statusFilter ? 'Try clearing filters or search terms.' : 'Register a new medicine batch to begin.'}
            </p>
            {!search && !statusFilter && (
              <Button size="sm" className="mt-4" onClick={handleCreate}>
                <Plus size={14} className="mr-1" /> Register Batch
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-6">Batch Number</th>
                  <th className="py-3.5 px-6">Verification Code</th>
                  <th className="py-3.5 px-6">Medicine</th>
                  <th className="py-3.5 px-6">Mfg Date</th>
                  <th className="py-3.5 px-6">Exp Date</th>
                  <th className="py-3.5 px-6">Scans</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {batches.map((batch) => {
                  const medicineName =
                    typeof batch.medicine === 'object' && batch.medicine !== null
                      ? batch.medicine.name
                      : 'Unknown';
                  const manufacturer =
                    typeof batch.medicine === 'object' && batch.medicine !== null
                      ? batch.medicine.manufacturer
                      : '';

                  return (
                    <tr key={batch._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-900">
                        {batch.batchNumber}
                      </td>
                      <td className="py-3.5 px-6 font-mono text-xs text-slate-500">
                        {batch.verificationCode}
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="font-medium text-slate-900">{medicineName}</div>
                        {manufacturer && <div className="text-xs text-slate-400">{manufacturer}</div>}
                      </td>
                      <td className="py-3.5 px-6 text-xs text-slate-500">{formatDate(batch.manufacturingDate)}</td>
                      <td className="py-3.5 px-6 text-xs font-medium text-slate-700">
                        {formatDate(batch.expiryDate)}
                      </td>
                      <td className="py-3.5 px-6">
                        <span className="font-semibold text-slate-800">{batch.scanCount || 0}</span>
                      </td>
                      <td className="py-3.5 px-6">
                        <Badge status={batch.status} />
                      </td>
                      <td className="py-3.5 px-6 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => handleEdit(batch)}
                          className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Edit batch"
                        >
                          <Edit2 size={16} />
                        </button>

                        {batch.status === 'active' ? (
                          <>
                            <button
                              onClick={() => triggerStatusChange(batch, 'recalled')}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Recall batch"
                            >
                              <AlertOctagon size={16} />
                            </button>
                            <button
                              onClick={() => triggerStatusChange(batch, 'suspicious')}
                              className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                              title="Flag suspicious"
                            >
                              <AlertTriangle size={16} />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => triggerStatusChange(batch, 'active')}
                            className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                            title="Reinstate to active"
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && batches.length > 0 && (
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Showing page <strong className="text-slate-800">{page}</strong> of{' '}
              <strong className="text-slate-800">{totalPages}</strong>
            </span>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                <ChevronLeft size={16} className="mr-1" /> Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                Next <ChevronRight size={16} className="ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Edit / Add Modal */}
      <BatchForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchBatches}
        batchToEdit={selectedBatch}
      />

      {/* Status Action Confirmation Dialog */}
      <ConfirmDialog
        isOpen={statusDialog.isOpen}
        title={statusDialog.title}
        message={statusDialog.message}
        confirmLabel="Confirm Status Change"
        confirmVariant={statusDialog.variant}
        isLoading={isUpdatingStatus}
        onConfirm={handleStatusConfirm}
        onCancel={() => setStatusDialog((prev) => ({ ...prev, isOpen: false, batch: null }))}
      />
    </div>
  );
};
