import React, { useState, useEffect } from 'react';
import { Batch, Medicine } from '../../types';
import { batchApi, BatchInput } from '../../services/endpoints/batches';
import { medicineApi } from '../../services/endpoints/medicines';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

interface BatchFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  batchToEdit?: Batch | null;
}

export const BatchForm: React.FC<BatchFormProps> = ({
  isOpen,
  onClose,
  onSuccess,
  batchToEdit,
}) => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loadingMedicines, setLoadingMedicines] = useState(false);

  const [formData, setFormData] = useState<BatchInput>({
    medicine: '',
    batchNumber: '',
    verificationCode: '',
    manufacturingDate: '',
    expiryDate: '',
    status: 'active',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Load medicines list for dropdown
  useEffect(() => {
    if (isOpen) {
      setLoadingMedicines(true);
      medicineApi
        .getAll(1, 100)
        .then((res) => {
          setMedicines(res.data || []);
        })
        .catch(() => {
          setApiError('Failed to load medicines list.');
        })
        .finally(() => setLoadingMedicines(false));
    }
  }, [isOpen]);

  useEffect(() => {
    if (batchToEdit) {
      const medId =
        typeof batchToEdit.medicine === 'string'
          ? batchToEdit.medicine
          : batchToEdit.medicine._id;

      setFormData({
        medicine: medId,
        batchNumber: batchToEdit.batchNumber,
        verificationCode: batchToEdit.verificationCode,
        manufacturingDate: batchToEdit.manufacturingDate ? batchToEdit.manufacturingDate.slice(0, 10) : '',
        expiryDate: batchToEdit.expiryDate ? batchToEdit.expiryDate.slice(0, 10) : '',
        status: batchToEdit.status,
      });
    } else {
      setFormData({
        medicine: '',
        batchNumber: '',
        verificationCode: '',
        manufacturingDate: new Date().toISOString().slice(0, 10),
        expiryDate: '',
        status: 'active',
      });
    }
    setErrors({});
    setApiError(null);
  }, [batchToEdit, isOpen]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.medicine) newErrors.medicine = 'Please select a medicine';
    if (!formData.batchNumber.trim()) newErrors.batchNumber = 'Batch number is required';
    if (!formData.verificationCode.trim()) newErrors.verificationCode = 'Verification code is required';
    if (!formData.manufacturingDate) newErrors.manufacturingDate = 'Manufacturing date is required';
    if (!formData.expiryDate) newErrors.expiryDate = 'Expiry date is required';
    if (formData.manufacturingDate && formData.expiryDate && formData.expiryDate <= formData.manufacturingDate) {
      newErrors.expiryDate = 'Expiry date must be after manufacturing date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const payload: BatchInput = {
        ...formData,
        batchNumber: formData.batchNumber.trim().toUpperCase(),
        verificationCode: formData.verificationCode.trim().toUpperCase(),
      };

      if (batchToEdit) {
        await batchApi.update(batchToEdit._id, payload);
      } else {
        await batchApi.create(payload);
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } }; message?: string };
      setApiError(errObj.response?.data?.message || errObj.message || 'Failed to save batch');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={batchToEdit ? 'Edit Batch Record' : 'Register New Batch'}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {apiError && (
          <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {apiError}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Select Medicine *</label>
          <select
            value={formData.medicine}
            onChange={(e) => setFormData({ ...formData, medicine: e.target.value })}
            disabled={loadingMedicines}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 bg-white"
          >
            <option value="">{loadingMedicines ? 'Loading medicines...' : '-- Choose Medicine --'}</option>
            {medicines.map((med) => (
              <option key={med._id} value={med._id}>
                {med.name} ({med.manufacturer}) - {med.category}
              </option>
            ))}
          </select>
          {errors.medicine && <p className="mt-1 text-xs text-red-600">{errors.medicine}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Batch Number *"
            value={formData.batchNumber}
            onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
            placeholder="e.g. BATCH-2024-001"
            error={errors.batchNumber}
          />

          <Input
            label="Verification Code (QR/Barcode) *"
            value={formData.verificationCode}
            onChange={(e) => setFormData({ ...formData, verificationCode: e.target.value })}
            placeholder="e.g. MED-PARA-001"
            error={errors.verificationCode}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Manufacturing Date *</label>
            <input
              type="date"
              value={formData.manufacturingDate}
              onChange={(e) => setFormData({ ...formData, manufacturingDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900"
            />
            {errors.manufacturingDate && (
              <p className="mt-1 text-xs text-red-600">{errors.manufacturingDate}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Expiry Date *</label>
            <input
              type="date"
              value={formData.expiryDate}
              onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900"
            />
            {errors.expiryDate && (
              <p className="mt-1 text-xs text-red-600">{errors.expiryDate}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Batch Status *</label>
          <select
            value={formData.status}
            onChange={(e) =>
              setFormData({
                ...formData,
                status: e.target.value as 'active' | 'recalled' | 'suspicious',
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 bg-white"
          >
            <option value="active">Active (Circulating)</option>
            <option value="recalled">Recalled (Immediate Health Warning)</option>
            <option value="suspicious">Suspicious (Under Investigation)</option>
          </select>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {batchToEdit ? 'Save Changes' : 'Register Batch'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
