import React, { useEffect, useState, useCallback } from 'react';
import {
  Bell,
  Plus,
  AlertTriangle,
  Info,
  AlertOctagon,
  Edit2,
  Trash2,
  RefreshCw,
  Clock,
  Radio,
} from 'lucide-react';
import { Alert } from '../../types';
import { alertApi } from '../../services/endpoints/alerts';
import { AlertForm } from './AlertForm';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { formatDate } from '../../utils/formatters';

export const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [alertToDelete, setAlertToDelete] = useState<Alert | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await alertApi.getAll();
      setAlerts(response.data || []);
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      setError(errObj.message || 'Failed to fetch safety alerts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleEdit = (alertItem: Alert) => {
    setSelectedAlert(alertItem);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setSelectedAlert(null);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (alertItem: Alert) => {
    setAlertToDelete(alertItem);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!alertToDelete) return;
    setIsDeleting(true);
    try {
      await alertApi.delete(alertToDelete._id);
      setIsDeleteDialogOpen(false);
      setAlertToDelete(null);
      fetchAlerts();
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } }; message?: string };
      alert(errObj.response?.data?.message || errObj.message || 'Failed to delete alert');
    } finally {
      setIsDeleting(false);
    }
  };

  const getSeverityIcon = (sev: string) => {
    switch (sev) {
      case 'critical':
        return <AlertOctagon size={20} className="text-red-600" />;
      case 'warning':
        return <AlertTriangle size={20} className="text-amber-600" />;
      default:
        return <Info size={20} className="text-sky-600" />;
    }
  };

  const getSeverityBorder = (sev: string) => {
    switch (sev) {
      case 'critical':
        return 'border-l-4 border-l-red-500';
      case 'warning':
        return 'border-l-4 border-l-amber-500';
      default:
        return 'border-l-4 border-l-sky-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Bell className="text-emerald-600" size={24} /> Safety Alerts
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Broadcast counterfeit alerts and health recall advisories to consumers
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" onClick={fetchAlerts} disabled={loading}>
            <RefreshCw size={14} className={`mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          <Button onClick={handleCreate} className="shadow-sm">
            <Plus size={16} className="mr-1.5" /> Broadcast Alert
          </Button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={fetchAlerts}>
            Retry
          </Button>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3 bg-white rounded-xl border border-slate-200">
          <Spinner size="lg" />
          <p className="text-sm text-slate-500">Loading alerts...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Bell size={24} />
          </div>
          <h3 className="text-base font-semibold text-slate-800">No active alerts</h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            You can broadcast public notices regarding drug recalls or counterfeit detections.
          </p>
          <Button size="sm" className="mt-4" onClick={handleCreate}>
            <Plus size={14} className="mr-1" /> Create First Alert
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {alerts.map((item) => (
            <div
              key={item._id}
              className={`bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between ${getSeverityBorder(
                item.severity
              )} hover:shadow-md transition-shadow`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center space-x-2.5">
                    {getSeverityIcon(item.severity)}
                    <h3 className="text-base font-bold text-slate-900 leading-snug">{item.title}</h3>
                  </div>
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <Badge status={item.severity} />
                    {item.isActive ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <Radio size={10} className="animate-pulse" /> Live
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                        Archived
                      </span>
                    )}
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                  {item.message}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock size={12} /> Issued {formatDate(item.createdAt)}
                </span>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleEdit(item)}
                    className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    title="Edit alert"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDeleteClick(item)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete alert"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit / Add Modal */}
      <AlertForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchAlerts}
        alertToEdit={selectedAlert}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="Delete Safety Alert"
        message={`Are you sure you want to permanently delete the alert "${alertToDelete?.title}"? It will no longer appear on consumer apps.`}
        confirmLabel="Delete Alert"
        confirmVariant="danger"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />
    </div>
  );
};
