import React, { useState, useEffect } from 'react';
import { Medicine } from '../../types';
import { medicineApi, MedicineInput } from '../../services/endpoints/medicines';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

interface MedicineFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  medicineToEdit?: Medicine | null;
}

const CATEGORIES = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Topical', 'Other'];

export const MedicineForm: React.FC<MedicineFormProps> = ({
  isOpen,
  onClose,
  onSuccess,
  medicineToEdit,
}) => {
  const [formData, setFormData] = useState<MedicineInput>({
    name: '',
    genericName: '',
    composition: '',
    manufacturer: '',
    category: 'Tablet',
    description: '',
    isActive: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (medicineToEdit) {
      setFormData({
        name: medicineToEdit.name,
        genericName: medicineToEdit.genericName,
        composition: medicineToEdit.composition,
        manufacturer: medicineToEdit.manufacturer,
        category: medicineToEdit.category,
        description: medicineToEdit.description || '',
        isActive: medicineToEdit.isActive,
      });
    } else {
      setFormData({
        name: '',
        genericName: '',
        composition: '',
        manufacturer: '',
        category: 'Tablet',
        description: '',
        isActive: true,
      });
    }
    setErrors({});
    setApiError(null);
  }, [medicineToEdit, isOpen]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Brand name is required';
    if (!formData.genericName.trim()) newErrors.genericName = 'Generic name is required';
    if (!formData.composition.trim()) newErrors.composition = 'Composition is required';
    if (!formData.manufacturer.trim()) newErrors.manufacturer = 'Manufacturer is required';
    if (!formData.category) newErrors.category = 'Category is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (medicineToEdit) {
        await medicineApi.update(medicineToEdit._id, formData);
      } else {
        await medicineApi.create(formData);
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } }; message?: string };
      setApiError(errObj.response?.data?.message || errObj.message || 'Operation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={medicineToEdit ? 'Edit Medicine' : 'Add New Medicine'}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {apiError && (
          <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {apiError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Brand / Commercial Name *"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Paracetamol 500mg"
            error={errors.name}
          />

          <Input
            label="Generic / Salt Name *"
            value={formData.genericName}
            onChange={(e) => setFormData({ ...formData, genericName: e.target.value })}
            placeholder="e.g. Acetaminophen"
            error={errors.genericName}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Manufacturer / Pharma Co. *"
            value={formData.manufacturer}
            onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
            placeholder="e.g. Cipla Ltd."
            error={errors.manufacturer}
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 bg-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
          </div>
        </div>

        <Input
          label="Active Composition & Strength *"
          value={formData.composition}
          onChange={(e) => setFormData({ ...formData, composition: e.target.value })}
          placeholder="e.g. Paracetamol IP 500mg, Caffeine 30mg"
          error={errors.composition}
        />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description / Indications</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Usage, dosage recommendations, storage instructions..."
            rows={3}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900"
          />
        </div>

        <div className="flex items-center space-x-2 pt-1">
          <input
            type="checkbox"
            id="isActive"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-slate-300 rounded"
          />
          <label htmlFor="isActive" className="text-sm font-medium text-slate-700 select-none">
            Active in verified catalog
          </label>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {medicineToEdit ? 'Save Changes' : 'Create Medicine'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
