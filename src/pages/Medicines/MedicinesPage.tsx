import React, { useEffect, useState, useCallback } from 'react';
import {
  Pill,
  Plus,
  Search,
  Edit2,
  Trash2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Database,
} from 'lucide-react';
import { Medicine } from '../../types';
import { medicineApi } from '../../services/endpoints/medicines';
import { MedicineForm } from './MedicineForm';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Spinner } from '../../components/ui/Spinner';
import { formatDate } from '../../utils/formatters';

export const MedicinesPage: React.FC = () => {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Pagination
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

  // Delete dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [medicineToDelete, setMedicineToDelete] = useState<Medicine | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Bulk add state
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
  const [isBulkAdding, setIsBulkAdding] = useState(false);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    const handleBulkAddConfirm = async () => {
    setIsBulkAdding(true);
    try {
      await medicineApi.bulkCreate(500);
      setIsBulkDialogOpen(false);
      setPage(1);
      await fetchMedicines();
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      setError(errObj.message || 'Failed to bulk add medicines.');
    } finally {
      setIsBulkAdding(false);
    }
  };

  return () => clearTimeout(handler);
  }, [search]);

  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await medicineApi.getAll(page, 10, debouncedSearch);
      setMedicines(response.data || []);
      const pagination = response.pagination || {
        total: response.total ?? (response.data?.length || 0),
        page: response.page ?? 1,
        totalPages: response.totalPages ?? 1,
      };
      setTotalPages(pagination.totalPages || 1);
      setTotalCount(pagination.total || 0);
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      setError(errObj.message || 'Failed to fetch medicines.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    fetchMedicines();
  }, [fetchMedicines]);

  const handleEdit = (med: Medicine) => {
    setSelectedMedicine(med);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setSelectedMedicine(null);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (med: Medicine) => {
    setMedicineToDelete(med);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!medicineToDelete) return;
    setIsDeleting(true);
    try {
      await medicineApi.delete(medicineToDelete._id);
      setIsDeleteDialogOpen(false);
      setMedicineToDelete(null);
      fetchMedicines();
    } catch (err: unknown) {
      const errObj = err as { response?: { data?: { message?: string } }; message?: string };
      alert(errObj.response?.data?.message || errObj.message || 'Failed to delete medicine');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkAddConfirm = async () => {
    setIsBulkAdding(true);
    try {
      await medicineApi.bulkCreate(500);
      setIsBulkDialogOpen(false);
      setPage(1);
      await fetchMedicines();
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      setError(errObj.message || 'Failed to bulk add medicines.');
    } finally {
      setIsBulkAdding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Pill className="text-emerald-600" size={24} /> Medicines
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Registered drug catalog and compositions ({totalCount} total)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setIsBulkDialogOpen(true)}
            className="shadow-sm"
          >
            <Database size={16} className="mr-1.5" /> Bulk Add 500
          </Button>
          <Button onClick={handleCreate} className="shadow-sm">
            <Plus size={16} className="mr-1.5" /> Add Medicine
          </Button>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by brand, generic, or manufacturer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 placeholder-slate-400"
          />
        </div>
        <Button variant="outline" size="sm" onClick={fetchMedicines} disabled={loading}>
          <RefreshCw size={14} className={`mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={fetchMedicines}>
            Retry
          </Button>
        </div>
      )}

      {/* Table & Content */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <Spinner size="lg" />
            <p className="text-sm text-slate-500">Loading medicines...</p>
          </div>
        ) : medicines.length === 0 ? (
          <div className="py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Pill size={24} />
            </div>
            <h3 className="text-base font-semibold text-slate-800">No medicines found</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              {search ? 'No medicines matched your search query.' : 'Get started by adding your first medicine.'}
            </p>
            {!search && (
              <Button size="sm" className="mt-4" onClick={handleCreate}>
                <Plus size={14} className="mr-1" /> Add Medicine
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-6">Brand / Commercial</th>
                  <th className="py-3.5 px-6">Generic Name</th>
                  <th className="py-3.5 px-6">Manufacturer</th>
                  <th className="py-3.5 px-6">Category</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6">Added</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {medicines.map((med) => (
                  <tr key={med._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-6 font-semibold text-slate-900">
                      <div>{med.name}</div>
                      <div className="text-xs font-normal text-slate-400 truncate max-w-xs">{med.composition}</div>
                    </td>
                    <td className="py-3.5 px-6">{med.genericName}</td>
                    <td className="py-3.5 px-6">{med.manufacturer}</td>
                    <td className="py-3.5 px-6">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                        {med.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-6">
                      <Badge status={med.isActive ? 'active' : 'inactive'} />
                    </td>
                    <td className="py-3.5 px-6 text-xs text-slate-500">{formatDate(med.createdAt)}</td>
                    <td className="py-3.5 px-6 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => handleEdit(med)}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        title="Edit medicine"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(med)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete medicine"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && medicines.length > 0 && (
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
      <MedicineForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={fetchMedicines}
        medicineToEdit={selectedMedicine}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="Delete Medicine"
        message={`Are you sure you want to delete "${medicineToDelete?.name}"? Batches linked to this medicine may become orphaned.`}
        confirmLabel="Delete Medicine"
        confirmVariant="danger"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setIsDeleteDialogOpen(false)}
      />

      {/* Bulk Add Confirmation */}
      <ConfirmDialog
        isOpen={isBulkDialogOpen}
        title="Bulk Add 500 Medicines"
        message="This will insert 500 sample medicine formulations into the MongoDB database for testing. Continue?"
        confirmLabel="Add 500 Medicines"
        confirmVariant="primary"
        isLoading={isBulkAdding}
        onConfirm={handleBulkAddConfirm}
        onCancel={() => setIsBulkDialogOpen(false)}
      />
    </div>
  );
};
