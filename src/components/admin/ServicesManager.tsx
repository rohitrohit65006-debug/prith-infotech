import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  Database,
  Edit3,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../../config/media';
import {
  deleteServiceItem,
  saveServiceItem,
  seedInitialServices,
} from '../../lib/adminService';
import { extractReadableError } from '../../lib/firestoreErrors';
import { uploadImageToStorage, validateImageFile } from '../../lib/storageUpload';
import type { ServiceCategory, ServiceDoc } from '../../types/cms';
import { ConfirmModal } from './ConfirmModal';

interface ServicesManagerProps {
  services: ServiceDoc[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', message: string) => void;
}

const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  core: 'Core Specialized Service',
  computer: 'Computer & Hardware',
  printer: 'Printer & Xerox',
  it: 'Other IT Solutions',
};

interface ServiceFormState {
  id?: string;
  title: string;
  category: ServiceCategory;
  description: string;
  imageUrl: string;
  includesText: string;
  displayOrder: number;
  active: boolean;
}

export function ServicesManager({
  services,
  onRefresh,
  onToast,
}: ServicesManagerProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ServiceCategory>(
    'all',
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ServiceFormState>({
    title: '',
    category: 'core',
    description: '',
    imageUrl: MEDIA_ASSETS.serviceImages.cctvInstallation,
    includesText: '',
    displayOrder: 1,
    active: true,
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceDoc | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services
      .filter((s) => {
        if (categoryFilter !== 'all' && s.category !== categoryFilter) {
          return false;
        }
        if (q) {
          const hay = `${s.title} ${s.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [services, search, categoryFilter]);

  const openCreateModal = () => {
    setForm({
      title: '',
      category: 'core',
      description: '',
      imageUrl: MEDIA_ASSETS.serviceImages.cctvInstallation,
      includesText: '',
      displayOrder: services.length + 1,
      active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (srv: ServiceDoc) => {
    setForm({
      id: srv.id,
      title: srv.title,
      category: srv.category,
      description: srv.description,
      imageUrl: srv.imageUrl,
      includesText: (srv.includes || []).join('\n'),
      displayOrder: srv.displayOrder,
      active: srv.active,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationError = validateImageFile(file, false);
    if (validationError) {
      onToast('error', validationError);
      e.target.value = '';
      return;
    }

    setUploadingImage(true);
    try {
      const url = await uploadImageToStorage('services', file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
      onToast('success', 'Service image uploaded.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Image upload failed.'));
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      onToast('error', 'Service title is required.');
      return;
    }
    setSaving(true);
    try {
      const includes = form.includesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      await saveServiceItem({
        id: form.id,
        title: form.title,
        category: form.category,
        description: form.description,
        imageUrl: form.imageUrl,
        includes,
        displayOrder: Number(form.displayOrder) || 1,
        active: form.active,
      });
      await onRefresh();
      setModalOpen(false);
      onToast('success', form.id ? 'Service updated.' : 'Service created.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Unable to save service.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (srv: ServiceDoc) => {
    try {
      await saveServiceItem({
        ...srv,
        active: !srv.active,
      });
      await onRefresh();
      onToast(
        'success',
        `"${srv.title}" is now ${srv.active ? 'hidden' : 'active'} on the website.`,
      );
    } catch (err) {
      onToast('error', extractReadableError(err, 'Unable to update status.'));
    }
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      await seedInitialServices();
      await onRefresh();
      onToast('success', 'Loaded initial 12 Prith Infotech services.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Failed to seed services.'));
    } finally {
      setSeeding(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteServiceItem(deleteTarget.id);
      setDeleteTarget(null);
      await onRefresh();
      onToast('success', 'Service deleted.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Failed to delete service.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-2xl bg-white border border-[#DCE7F8] p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#087BFF]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
              className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 pl-10 pr-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'all' | ServiceCategory)
            }
            aria-label="Filter services by category"
            className="rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {services.length === 0 && (
            <button
              type="button"
              disabled={seeding}
              onClick={() => void handleSeedDefaults()}
              className="inline-flex items-center gap-2 rounded-full border border-[#087BFF]/40 bg-[#F4F8FF] px-4 py-2 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer disabled:opacity-60"
            >
              {seeding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Database className="h-3.5 w-3.5 text-[#087BFF]" aria-hidden="true" />
              )}
              <span>Load Default 12 Services</span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white btn-red-gradient cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      {/* Services List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DCE7F8] p-12 text-center space-y-3 shadow-xs">
          <p className="font-display text-base font-bold text-[#061A3A]">
            {services.length === 0
              ? 'No services stored in Firestore yet'
              : 'No services match your search'}
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {services.length === 0
              ? 'The live website currently displays the built-in 12 Prith Infotech services as defaults. Click "Load Default 12 Services" above to import them into Firestore for editing, or add a new service.'
              : 'Try adjusting your search query or category filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((srv) => (
            <div
              key={srv.id}
              className={`rounded-2xl bg-white border overflow-hidden shadow-xs flex flex-col justify-between ${
                srv.active ? 'border-[#DCE7F8]' : 'border-slate-200 opacity-75'
              }`}
            >
              <div>
                <div className="relative h-44 bg-[#041229]">
                  <img
                    src={srv.imageUrl || MEDIA_ASSETS.heroTechCompositeSrc}
                    alt={srv.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-lg bg-[#061A3A]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {CATEGORY_LABELS[srv.category]}
                  </span>
                  <span
                    className={`absolute top-3 right-3 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      srv.active
                        ? 'bg-[#128C4A] text-white'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    {srv.active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#061A3A]">
                      {srv.title}
                    </h3>
                    <span className="text-xs font-bold text-[#087BFF] tabular-nums">
                      #{srv.displayOrder}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {srv.description}
                  </p>
                  {srv.includes.length > 0 && (
                    <p className="mt-2 text-[11px] font-semibold text-[#087BFF]">
                      {srv.includes.length} included checklist items
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#DCE7F8] bg-[#F4F8FF]/40 px-4 py-3">
                <button
                  type="button"
                  onClick={() => void handleToggleActive(srv)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#061A3A] hover:text-[#087BFF] cursor-pointer"
                >
                  {srv.active ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Deactivate</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[#128C4A]"
                        aria-hidden="true"
                      />
                      <span>Activate</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(srv)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCE7F8] bg-white px-3 py-1.5 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(srv)}
                    aria-label={`Delete ${srv.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F20D20]/30 bg-white text-[#F20D20] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Service Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041229]/70 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-white border border-[#DCE7F8] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#DCE7F8] px-6 py-4 bg-[#061A3A] text-white">
              <h2 className="font-display text-base font-bold">
                {form.id ? 'Edit Service' : 'Add New Service'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex-1 overflow-y-auto p-6 space-y-4 text-sm"
            >
              <div>
                <label className="block text-xs font-bold text-[#061A3A] mb-1">
                  Service Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g., CCTV Camera Installation"
                  className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#061A3A] mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as ServiceCategory,
                      }))
                    }
                    className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
                  >
                    {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#061A3A] mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.displayOrder}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        displayOrder: Number(e.target.value) || 1,
                      }))
                    }
                    className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061A3A] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061A3A] mb-1">
                  Service Checklist Items (Optional — one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.includesText}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      includesText: e.target.value,
                    }))
                  }
                  placeholder="Indoor CCTV Camera Installation&#10;DVR and NVR Installation"
                  className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061A3A] mb-1">
                  Service Image (Upload or Paste URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                    }
                    placeholder="https://... or /images/..."
                    className="flex-1 rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#087BFF]/40 bg-[#F4F8FF] px-3.5 py-2 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer shrink-0">
                    {uploadingImage ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="h-3.5 w-3.5 text-[#087BFF]" aria-hidden="true" />
                    )}
                    <span>Upload Image</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#061A3A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, active: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-[#DCE7F8] text-[#087BFF]"
                />
                <span>Active (Visible on Services &amp; Support pages)</span>
              </label>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#DCE7F8]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-[#DCE7F8] bg-white px-4 py-2 text-xs font-semibold text-[#061A3A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white btn-blue-glow cursor-pointer disabled:opacity-70"
                >
                  {saving && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  <span>{form.id ? 'Update Service' : 'Create Service'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Service?"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? It will be removed from the Services page.`}
        confirmLabel="Delete Service"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
