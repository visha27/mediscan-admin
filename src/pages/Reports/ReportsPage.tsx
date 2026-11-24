import React, { useEffect, useState, useCallback } from 'react';
import {
  FileText,
  Search,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { Report } from '../../types';
import { reportApi } from '../../services/endpoints/reports';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { formatDate, formatDateTime } from '../../utils/formatters';

export const ReportsPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Pagination
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Detail Modal state
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await reportApi.getAll(page, 10, statusFilter || undefined);
      setReports(response.data || []);
      const pagination = response.pagination || {
        total: response.total ?? (response.data?.length || 0),
        page: response.page ?? 1,
        totalPages: response.totalPages ?? 1,
      };
      setTotalPages(pagination.totalPages || 1);
      setTotalCount(pagination.total || 0);
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      setError(errObj.message || 'Failed to fetch reports.');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleOpenDetail = (report: Report) => {
    setSelectedReport(report);
    setAdminNotes(report.adminNotes || '');
    setModalError(null);
  };

  const handleStatusChange = async (newStatus: 'valid' | 'rejected') => {
    if (!selectedReport) return;
    setIsUpdating(true);
    setModalError(null);
    try {
      const updated = await reportApi.updateStatus(selectedReport._id, newStatus, adminNotes);
      setSelectedReport(updated.data);
      fetchReports();
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } }; message?: string };
      setModalError(errObj.response?.data?.message || errObj.message || 'Failed to update report status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const getImageUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    const backendBase = import.meta.env.VITE_API_URL?.replace(/\/api$/, '') || 'http://localhost:5000';
    return `${backendBase}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const filteredReports = reports.filter((rep) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      rep.medicineName?.toLowerCase().includes(q) ||
      rep.batchNumber?.toLowerCase().includes(q) ||
      rep.storeName?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="text-emerald-600" size={24} /> Consumer Reports
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Review suspicious medicine complaints submitted by consumers ({totalCount} total)
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchReports} disabled={loading}>
          <RefreshCw size={14} className={`mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search medicine, batch, store..."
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
            <option value="pending">Pending Review</option>
            <option value="valid">Valid (Confirmed)</option>
            <option value="rejected">Rejected (False Report)</option>
          </select>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={fetchReports}>
            Retry
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <Spinner size="lg" />
            <p className="text-sm text-slate-500">Loading reports...</p>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <FileText size={24} />
            </div>
            <h3 className="text-base font-semibold text-slate-800">No reports found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              {statusFilter || search ? 'Try adjusting your search filters.' : 'No consumer counterfeit reports registered yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-6">Medicine & Batch</th>
                  <th className="py-3.5 px-6">Reported Store</th>
                  <th className="py-3.5 px-6">Reporter</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6">Date</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReports.map((report) => {
                  const userName =
                    typeof report.user === 'object' && report.user !== null
                      ? report.user.name
                      : 'Anonymous';
                  const userEmail =
                    typeof report.user === 'object' && report.user !== null
                      ? report.user.email
                      : '';

                  return (
                    <tr key={report._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-6">
                        <div className="font-semibold text-slate-900">{report.medicineName}</div>
                        <div className="font-mono text-xs text-slate-400">Batch: {report.batchNumber || 'N/A'}</div>
                      </td>
                      <td className="py-3.5 px-6 font-medium text-slate-800">{report.storeName}</td>
                      <td className="py-3.5 px-6">
                        <div>{userName}</div>
                        {userEmail && <div className="text-xs text-slate-400">{userEmail}</div>}
                      </td>
                      <td className="py-3.5 px-6">
                        <Badge status={report.status} />
                      </td>
                      <td className="py-3.5 px-6 text-xs text-slate-500">{formatDate(report.createdAt)}</td>
                      <td className="py-3.5 px-6 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenDetail(report)}
                          className="hover:border-emerald-500 hover:text-emerald-600"
                        >
                          <Eye size={14} className="mr-1" /> View Details
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && reports.length > 0 && (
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

      {/* Report Detail Modal */}
      {selectedReport && (
        <Modal
          isOpen={!!selectedReport}
          onClose={() => setSelectedReport(null)}
          title="Consumer Report Details"
          maxWidth="max-w-2xl"
        >
          <div className="space-y-5">
            {modalError && (
              <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 rounded-lg">
                {modalError}
              </div>
            )}

            {/* Quick Metadata */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="block text-[11px] font-semibold text-slate-400 uppercase">Status</span>
                <div className="mt-1">
                  <Badge status={selectedReport.status} />
                </div>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-slate-400 uppercase">Batch</span>
                <span className="block text-sm font-mono font-bold text-slate-900 mt-1">
                  {selectedReport.batchNumber || 'N/A'}
                </span>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-slate-400 uppercase">Reported Store</span>
                <span className="block text-sm font-medium text-slate-800 mt-1">
                  {selectedReport.storeName}
                </span>
              </div>
              <div>
                <span className="block text-[11px] font-semibold text-slate-400 uppercase">Timestamp</span>
                <span className="block text-xs text-slate-600 mt-1 flex items-center gap-1">
                  <Clock size={12} /> {formatDateTime(selectedReport.createdAt)}
                </span>
              </div>
            </div>

            {/* Medicine details */}
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Medicine Name
              </h4>
              <p className="text-base font-semibold text-slate-900">{selectedReport.medicineName}</p>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                User Statement / Problem Description
              </h4>
              <div className="p-3.5 bg-slate-50 rounded-lg text-sm text-slate-700 border border-slate-200 whitespace-pre-wrap leading-relaxed">
                {selectedReport.description || 'No description provided.'}
              </div>
            </div>

            {/* Attached Image */}
            {selectedReport.imageUrl && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Attached Photographic Proof
                  </h4>
                  <a
                    href={getImageUrl(selectedReport.imageUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-emerald-600 hover:text-emerald-700 flex items-center gap-1 font-medium"
                  >
                    Open original <ExternalLink size={12} />
                  </a>
                </div>
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900 max-h-64 flex items-center justify-center">
                  <img
                    src={getImageUrl(selectedReport.imageUrl)}
                    alt="Consumer upload proof"
                    className="max-h-64 object-contain"
                  />
                </div>
              </div>
            )}

            {/* Admin Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Admin Audit Notes & Finding
              </label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Log internal investigation findings, manufacturer contact, or resolution..."
                rows={3}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Marking status updates public metrics & alert warnings.
              </span>
              <div className="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleStatusChange('rejected')}
                  isLoading={isUpdating}
                  disabled={selectedReport.status === 'rejected'}
                >
                  <XCircle size={14} className="mr-1.5" /> Reject Report
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleStatusChange('valid')}
                  isLoading={isUpdating}
                  disabled={selectedReport.status === 'valid'}
                >
                  <CheckCircle size={14} className="mr-1.5" /> Confirm as Valid Counterfeit
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
