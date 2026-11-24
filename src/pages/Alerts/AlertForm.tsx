import React, { useState, useEffect } from 'react';
import { Alert } from '../../types';
import { alertApi, AlertInput } from '../../services/endpoints/alerts';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

interface AlertFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  alertToEdit?: Alert | null;
}

export const AlertForm: React.FC<AlertFormProps> = ({
  isOpen,
  onClose,
  onSuccess,
  alertToEdit,
}) => {
  const [formData, setFormData] = useState<AlertInput>({
    title: '',
    message: '',
    severity: 'warning',
    isActive: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (alertToEdit) {
      setFormData({
        title: alertToEdit.title,
        message: alertToEdit.message,
        severity: alertToEdit.severity,
        isActive: alertToEdit.isActive,
      });
    } else {
      setFormData({
        title: '',
        message: '',
        severity: 'warning',
        isActive: true,
      });
    }
    setErrors({});
    setApiError(null);
  }, [alertToEdit, isOpen]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Alert title is required';
    if (!formData.message.trim()) newErrors.message = 'Alert message is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (alertToEdit) {
        await alertApi.update(alertToEdit._id, formData);
      } else {
        await alertApi.create(formData);
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } }; message?: string };
      setApiError(errObj.response?.data?.message || errObj.message || 'Failed to save alert');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={alertToEdit ? 'Edit Public Health Alert' : 'Issue Safety Alert'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {apiError && (
          <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {apiError}
          </div>
        )}

        <Input
          label="Alert Headline / Title *"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          placeholder="e.g. Critical Recall: Contaminated Cough Syrup Batch CS-891"
          error={errors.title}
        />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Severity Level *
          </label>
          <select
            value={formData.severity}
            onChange={(e) =>
              setFormData({
                ...formData,
                severity: e.target.value as 'info' | 'warning' | 'critical',
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 bg-white"
          >
            <option value="info">Info (Advisory / Best Practices)</option>
            <option value="warning">Warning (Suspicious Distribution)</option>
            <option value="critical">Critical (Immediate Health Threat / Recall)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Public Alert Notice / Details *
          </label>
          <textarea
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Detailed instructions for consumers, affected batch numbers, side effects, and disposal advice..."
            rows={4}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
          />
          {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
        </div>

        <div className="flex items-center space-x-2 pt-1">
          <input
            type="checkbox"
            id="isActiveAlert"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded"
          />
          <label htmlFor="isActiveAlert" className="text-sm font-medium text-slate-700 select-none">
            Broadcast actively to consumer app & verification screen
          </label>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {alertToEdit ? 'Save Changes' : 'Broadcast Alert'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
