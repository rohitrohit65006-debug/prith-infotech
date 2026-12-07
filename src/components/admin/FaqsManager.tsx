import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Database,
  Edit3,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { FAQ_CATEGORY_LABELS } from '../../data/defaultCmsData';
import {
  deleteFaqItem,
  saveFaqItem,
  seedInitialFaqs,
} from '../../lib/adminService';
import { extractReadableError } from '../../lib/firestoreErrors';
import type { FaqCategoryId, FaqDoc } from '../../types/cms';
import { ConfirmModal } from './ConfirmModal';

interface FaqsManagerProps {
  faqs: FaqDoc[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', message: string) => void;
}

interface FaqFormState {
  id?: string;
  categoryId: FaqCategoryId;
  question: string;
  answer: string;
  displayOrder: number;
  active: boolean;
}

export function FaqsManager({ faqs, onRefresh, onToast }: FaqsManagerProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | FaqCategoryId>(
    'all',
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FaqFormState>({
    categoryId: 'cctv-installation',
    question: '',
    answer: '',
    displayOrder: 1,
    active: true,
  });

  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FaqDoc | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs
      .filter((f) => {
        if (categoryFilter !== 'all' && f.categoryId !== categoryFilter) {
          return false;
        }
        if (q) {
          const hay = `${f.question} ${f.answer} ${f.categoryHeading}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [faqs, search, categoryFilter]);

  const openCreateModal = () => {
    setForm({
      categoryId: 'cctv-installation',
      question: '',
      answer: '',
      displayOrder: faqs.length + 1,
      active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (faq: FaqDoc) => {
    setForm({
      id: faq.id,
      categoryId: faq.categoryId,
      question: faq.question,
      answer: faq.answer,
      displayOrder: faq.displayOrder,
      active: faq.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) {
      onToast('error', 'Both question and answer are required.');
      return;
    }

    setSaving(true);
    try {
      await saveFaqItem({
        id: form.id,
        categoryId: form.categoryId,
        categoryHeading: FAQ_CATEGORY_LABELS[form.categoryId],
        question: form.question,
        answer: form.answer,
        displayOrder: Number(form.displayOrder) || 1,
        active: form.active,
      });
      await onRefresh();
      setModalOpen(false);
      onToast('success', form.id ? 'FAQ updated.' : 'FAQ added.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Unable to save FAQ.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (faq: FaqDoc) => {
    try {
      await saveFaqItem({
        ...faq,
        active: !faq.active,
      });
      await onRefresh();
      onToast(
        'success',
        `FAQ is now ${faq.active ? 'hidden' : 'active'} on /faq.`,
      );
    } catch (err) {
      onToast('error', extractReadableError(err, 'Unable to update status.'));
    }
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      await seedInitialFaqs();
      await onRefresh();
      onToast('success', 'Loaded default 17 Prith Infotech FAQs.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Failed to seed FAQs.'));
    } finally {
      setSeeding(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteFaqItem(deleteTarget.id);
      setDeleteTarget(null);
      await onRefresh();
      onToast('success', 'FAQ deleted.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Failed to delete FAQ.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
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
              placeholder="Search questions or answers..."
              className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 pl-10 pr-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as 'all' | FaqCategoryId)
            }
            aria-label="Filter FAQs by category"
            className="rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
          >
            <option value="all">All Categories</option>
            {Object.entries(FAQ_CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {faqs.length === 0 && (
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
              <span>Load Default 17 FAQs</span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-white btn-red-gradient cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add FAQ</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#DCE7F8] p-12 text-center space-y-3 shadow-xs">
          <p className="font-display text-base font-bold text-[#061A3A]">
            {faqs.length === 0
              ? 'No FAQs stored in Firestore yet'
              : 'No FAQs match your filters'}
          </p>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {faqs.length === 0
              ? 'The /faq page currently displays the built-in 17 FAQs until you load them into Firestore for editing or add a new FAQ.'
              : 'Try adjusting your search query or category filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((faq) => (
            <div
              key={faq.id}
              className={`rounded-2xl bg-white border p-5 shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                faq.active ? 'border-[#DCE7F8]' : 'border-slate-200 opacity-75'
              }`}
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#F4F8FF] px-2.5 py-0.5 text-[11px] font-bold text-[#087BFF]">
                    {FAQ_CATEGORY_LABELS[faq.categoryId]}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                    Order #{faq.displayOrder}
                  </span>
                  {!faq.active && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
                      Hidden
                    </span>
                  )}
                </div>
                <h3 className="font-display text-base font-bold text-[#061A3A]">
                  {faq.question}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {faq.answer}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleToggleActive(faq)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/60 px-2.5 py-1.5 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer"
                >
                  {faq.active ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-[#128C4A]"
                        aria-hidden="true"
                      />
                      <span>Show</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(faq)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DCE7F8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(faq)}
                  aria-label="Delete FAQ"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F20D20]/30 bg-white text-[#F20D20] hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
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
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#DCE7F8] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#DCE7F8] px-6 py-4 bg-[#061A3A] text-white">
              <h2 className="font-display text-base font-bold">
                {form.id ? 'Edit FAQ' : 'Add New FAQ'}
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

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#061A3A] mb-1">
                    Category
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        categoryId: e.target.value as FaqCategoryId,
                      }))
                    }
                    className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
                  >
                    {Object.entries(FAQ_CATEGORY_LABELS).map(([k, label]) => (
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
                  Question *
                </label>
                <input
                  type="text"
                  required
                  value={form.question}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, question: e.target.value }))
                  }
                  placeholder="Enter customer question"
                  className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061A3A] mb-1">
                  Answer *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.answer}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, answer: e.target.value }))
                  }
                  placeholder="Enter clear answer"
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
                <span>Active (Visible on /faq page)</span>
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
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white btn-blue-glow cursor-pointer disabled:opacity-70"
                >
                  {saving && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  <span>{form.id ? 'Update FAQ' : 'Save FAQ'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete FAQ?"
        description={`Are you sure you want to delete "${deleteTarget?.question}"?`}
        confirmLabel="Delete FAQ"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
