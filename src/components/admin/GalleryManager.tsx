import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Database,
  Edit3,
  EyeOff,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../../config/media';
import {
  deleteGalleryItem,
  reorderGalleryItems,
  saveGalleryItem,
  seedInitialGallery,
} from '../../lib/adminService';
import { extractReadableError } from '../../lib/firestoreErrors';
import { uploadImageToStorage, validateImageFile } from '../../lib/storageUpload';
import type { GalleryCategory, GalleryItemDoc } from '../../types/cms';
import { ConfirmModal } from './ConfirmModal';

interface GalleryManagerProps {
  items: GalleryItemDoc[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', message: string) => void;
}

const GALLERY_CATEGORIES: Record<GalleryCategory, string> = {
  shop: 'Shop Photo',
  cctv: 'CCTV Work',
  laptop_computer: 'Laptop / Computer Repair',
  printer: 'Printer & Xerox',
  other: 'Other Work',
};

interface GalleryFormState {
  id?: string;
  title: string;
  description: string;
  category: GalleryCategory;
  imageUrl: string;
  alt: string;
  displayOrder: number;
  active: boolean;
}

export function GalleryManager({
  items,
  onRefresh,
  onToast,
}: GalleryManagerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<GalleryFormState>({
    title: '',
    description: '',
    category: 'cctv',
    imageUrl: MEDIA_ASSETS.serviceImages.cctvInstallation,
    alt: '',
    displayOrder: 1,
    active: true,
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItemDoc | null>(null);
  const [deleting, setDeleting] = useState(false);

  const sorted = [...items].sort((a, b) => a.displayOrder - b.displayOrder);

  const openCreateModal = () => {
    setForm({
      title: '',
      description: '',
      category: 'cctv',
      imageUrl: MEDIA_ASSETS.serviceImages.cctvInstallation,
      alt: '',
      displayOrder: sorted.length + 1,
      active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (item: GalleryItemDoc) => {
    setForm({
      id: item.id,
      title: item.title,
      description: item.description,
      category: item.category,
      imageUrl: item.imageUrl,
      alt: item.alt,
      displayOrder: item.displayOrder,
      active: item.active,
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
      const url = await uploadImageToStorage('gallery', file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
      onToast('success', 'Gallery photo uploaded.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Photo upload failed.'));
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.imageUrl.trim()) {
      onToast('error', 'Title and image URL are required.');
      return;
    }

    setSaving(true);
    try {
      await saveGalleryItem({
        id: form.id,
        title: form.title,
        description: form.description,
        category: form.category,
        imageUrl: form.imageUrl,
        alt: form.alt || form.title,
        displayOrder: Number(form.displayOrder) || 1,
        active: form.active,
      });
      await onRefresh();
      setModalOpen(false);
      onToast(
        'success',
        form.id ? 'Gallery photo updated.' : 'Gallery photo added.',
      );
    } catch (err) {
      onToast(
        'error',
        extractReadableError(err, 'Unable to save gallery item.'),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const reordered = [...sorted];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    setReordering(true);
    try {
      await reorderGalleryItems(reordered);
      await onRefresh();
      onToast('success', 'Gallery display order updated.');
    } catch (err) {
      onToast(
        'error',
        extractReadableError(err, 'Unable to reorder gallery items.'),
      );
    } finally {
      setReordering(false);
    }
  };

  const handleToggleActive = async (item: GalleryItemDoc) => {
    try {
      await saveGalleryItem({
        ...item,
        active: !item.active,
      });
      await onRefresh();
      onToast(
        'success',
        `"${item.title}" is now ${item.active ? 'hidden' : 'visible'} in Home Our Work Gallery.`,
      );
    } catch (err) {
      onToast(
        'error',
        extractReadableError(err, 'Unable to update visibility.'),
      );
    }
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      await seedInitialGallery();
      await onRefresh();
      onToast('success', 'Loaded default 5 Our Work Gallery photos.');
    } catch (err) {
      onToast(
        'error',
        extractReadableError(err, 'Failed to load default gallery.'),
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteGalleryItem(deleteTarget.id);
      setDeleteTarget(null);
      await onRefresh();
      onToast('success', 'Gallery photo removed.');
    } catch (err) {
      onToast(
        'error',
        extractReadableError(err, 'Failed to remove gallery photo.'),
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-[#DCE7F8] p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#061A3A]">
            Home Page — Our Work Gallery
          </h2>
          <p className="text-xs text-slate-500">
            Photos managed here sync directly to the Our Work Gallery section on
            the Home page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {items.length === 0 && (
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
              <span>Load Default 5 Gallery Photos</span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white btn-red-gradient cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Gallery Photo</span>
          </button>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DCE7F8] p-12 text-center space-y-3 shadow-xs">
          <p className="font-display text-base font-bold text-[#061A3A]">
            No gallery items stored in Firestore yet
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            The Home page displays the built-in 5 gallery photos until you load
            them into Firestore or add new photos here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {sorted.map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-2xl bg-white border overflow-hidden shadow-xs flex flex-col justify-between ${
                item.active ? 'border-[#DCE7F8]' : 'border-slate-200 opacity-75'
              }`}
            >
              <div>
                <div className="relative h-48 bg-[#041229]">
                  <img
                    src={item.imageUrl}
                    alt={item.alt || item.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 rounded-lg bg-[#061A3A]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {GALLERY_CATEGORIES[item.category]}
                  </span>
                  <span
                    className={`absolute top-3 right-3 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      item.active
                        ? 'bg-[#128C4A] text-white'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    {item.active ? 'Visible' : 'Hidden'}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#061A3A]">
                      {item.title}
                    </h3>
                    <span className="text-xs font-bold text-[#087BFF] tabular-nums">
                      #{idx + 1}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#DCE7F8] bg-[#F4F8FF]/40 px-4 py-3">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={reordering || idx === 0}
                    onClick={() => void handleMove(idx, -1)}
                    aria-label="Move up"
                    title="Move earlier"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE7F8] bg-white text-[#061A3A] hover:border-[#087BFF] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={reordering || idx === sorted.length - 1}
                    onClick={() => void handleMove(idx, 1)}
                    aria-label="Move down"
                    title="Move later"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE7F8] bg-white text-[#061A3A] hover:border-[#087BFF] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleActive(item)}
                    className="ml-1 inline-flex items-center gap-1 text-xs font-semibold text-[#061A3A] hover:text-[#087BFF] cursor-pointer"
                  >
                    {item.active ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[#128C4A]"
                        aria-hidden="true"
                      />
                    )}
                    <span>{item.active ? 'Hide' : 'Show'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DCE7F8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.title}`}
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

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041229]/70 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-white border border-[#DCE7F8] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#DCE7F8] px-6 py-4 bg-[#061A3A] text-white">
              <h2 className="font-display text-base font-bold">
                {form.id ? 'Edit Gallery Photo' : 'Add Gallery Photo'}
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
                  Title *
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
                        category: e.target.value as GalleryCategory,
                      }))
                    }
                    className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
                  >
                    {Object.entries(GALLERY_CATEGORIES).map(([k, label]) => (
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
                  Description / Caption
                </label>
                <textarea
                  rows={2}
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
                  Photo (Upload or Paste URL) *
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    required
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
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061A3A] mb-1">
                  Image Alt Text (Accessibility &amp; SEO)
                </label>
                <input
                  type="text"
                  value={form.alt}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, alt: e.target.value }))
                  }
                  placeholder="Describe what is shown in the photo"
                  className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                />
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
                <span>Visible on Home Page Our Work Gallery</span>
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
                  <span>{form.id ? 'Update Photo' : 'Add Photo'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Gallery Photo?"
        description={`Are you sure you want to delete "${deleteTarget?.title}" from Our Work Gallery?`}
        confirmLabel="Delete Photo"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
