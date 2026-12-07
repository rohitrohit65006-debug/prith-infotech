import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  Loader2,
  MessageCircle,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { isSafePublicUrl } from '../../context/SiteDataContext';
import {
  deleteSupportRequest,
  updateSupportRequest,
} from '../../lib/adminService';
import { extractReadableError } from '../../lib/firestoreErrors';
import type { SupportRequestDoc, SupportStatus } from '../../types/cms';
import { ConfirmModal } from './ConfirmModal';
import {
  buildCustomerWhatsAppHref,
  formatFirestoreDate,
  getTimestampMillis,
} from './adminTypes';

interface SupportManagerProps {
  requests: SupportRequestDoc[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', message: string) => void;
}

const SUPPORT_STATUSES: SupportStatus[] = [
  'New',
  'Pending',
  'In Progress',
  'Completed',
  'Cancelled',
];

const PAGE_SIZE = 10;

export function SupportManager({
  requests,
  onRefresh,
  onToast,
}: SupportManagerProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | SupportStatus>('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const [activeTicket, setActiveTicket] = useState<SupportRequestDoc | null>(
    null,
  );
  const [editStatus, setEditStatus] = useState<SupportStatus>('New');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<SupportRequestDoc | null>(
    null,
  );
  const [deleting, setDeleting] = useState(false);

  const uniqueServices = useMemo(() => {
    const set = new Set(requests.map((r) => r.selectedService).filter(Boolean));
    return Array.from(set).sort();
  }, [requests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests
      .filter((item) => {
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (
          serviceFilter !== 'all' &&
          item.selectedService !== serviceFilter
        ) {
          return false;
        }
        if (q) {
          const hay = `${item.fullName} ${item.mobileNumber} ${item.emailAddress} ${item.ticketRef} ${item.selectedService} ${item.details}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const diff =
          getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
        return sortOrder === 'newest' ? diff : -diff;
      });
  }, [requests, search, statusFilter, serviceFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const openTicketModal = (ticket: SupportRequestDoc) => {
    setActiveTicket(ticket);
    setEditStatus(ticket.status);
    setEditNotes(ticket.adminNotes || '');
  };

  const handleSaveTicket = async () => {
    if (!activeTicket) return;
    setSaving(true);
    try {
      await updateSupportRequest(activeTicket.id, {
        status: editStatus,
        adminNotes: editNotes,
      });
      await onRefresh();
      setActiveTicket(null);
      onToast('success', 'Support ticket updated.');
    } catch (err) {
      onToast(
        'error',
        extractReadableError(err, 'Failed to update support ticket.'),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSupportRequest(deleteTarget.id);
      if (activeTicket?.id === deleteTarget.id) {
        setActiveTicket(null);
      }
      setDeleteTarget(null);
      await onRefresh();
      onToast('success', 'Support request deleted.');
    } catch (err) {
      onToast(
        'error',
        extractReadableError(err, 'Failed to delete support request.'),
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="rounded-2xl bg-white border border-[#DCE7F8] p-4 sm:p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#087BFF]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search ticket, customer, mobile..."
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 pl-10 pr-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={serviceFilter}
          onChange={(e) => {
            setServiceFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by support service"
          className="rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
        >
          <option value="all">All Support Services</option>
          {uniqueServices.map((srv) => (
            <option key={srv} value={srv}>
              {srv}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'all' | SupportStatus);
            setPage(1);
          }}
          aria-label="Filter by support status"
          className="rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {SUPPORT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) =>
            setSortOrder(e.target.value as 'newest' | 'oldest')
          }
          aria-label="Sort support requests"
          className="rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-[#DCE7F8] shadow-xs overflow-hidden">
        {paginated.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No support requests match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F8FF] border-b border-[#DCE7F8] text-xs font-bold uppercase tracking-wider text-[#061A3A]">
                <tr>
                  <th className="px-4 py-3.5">Ticket &amp; Customer</th>
                  <th className="px-4 py-3.5">Service</th>
                  <th className="px-4 py-3.5">Issue Details</th>
                  <th className="px-4 py-3.5">Image</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE7F8]/70">
                {paginated.map((item) => {
                  const waHref = buildCustomerWhatsAppHref(
                    item.mobileNumber,
                    `Hello ${item.fullName}, regarding your support ticket ${item.ticketRef} (${item.selectedService}) at Prith Infotech:`,
                  );
                  const hasImage = isSafePublicUrl(item.attachmentUrl);
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F4F8FF]/40 transition-colors"
                    >
                      <td className="px-4 py-3.5 align-top">
                        <p className="text-[11px] font-bold text-[#087BFF] tabular-nums">
                          {item.ticketRef}
                        </p>
                        <p className="font-bold text-[#061A3A]">
                          {item.fullName}
                        </p>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {item.mobileNumber}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {formatFirestoreDate(item.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span className="inline-block rounded-lg bg-[#F4F8FF] px-2.5 py-1 text-xs font-semibold text-[#061A3A]">
                          {item.selectedService}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-top max-w-xs">
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {item.details}
                        </p>
                        {item.adminNotes && (
                          <p className="mt-1 text-[11px] font-medium text-[#087BFF] line-clamp-1">
                            Note: {item.adminNotes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        {hasImage ? (
                          <button
                            type="button"
                            onClick={() => openTicketModal(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE7F8] p-1 hover:border-[#087BFF] cursor-pointer"
                          >
                            <img
                              src={item.attachmentUrl}
                              alt={item.attachmentName || 'Attachment'}
                              className="h-9 w-9 rounded object-cover"
                            />
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">None</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span
                          className={`inline-block rounded-lg px-2.5 py-1 text-xs font-bold ${
                            item.status === 'Completed'
                              ? 'bg-emerald-50 text-[#128C4A]'
                              : item.status === 'Cancelled'
                                ? 'bg-slate-100 text-slate-500'
                                : item.status === 'New'
                                  ? 'bg-red-50 text-[#F20D20]'
                                  : 'bg-[#F4F8FF] text-[#087BFF]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openTicketModal(item)}
                            title="Inspect & Update Ticket"
                            aria-label="Inspect & Update Ticket"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE7F8] text-[#061A3A] hover:border-[#087BFF] hover:text-[#087BFF] cursor-pointer"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="WhatsApp customer"
                              aria-label="WhatsApp customer"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#128C4A] text-white hover:bg-[#0F763E]"
                            >
                              <MessageCircle
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            title="Delete support ticket"
                            aria-label="Delete support ticket"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F20D20]/30 text-[#F20D20] hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#DCE7F8] px-4 py-3 text-xs text-slate-600">
            <span>
              Page {currentPage} of {totalPages} ({filtered.length} requests)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-[#DCE7F8] px-3 py-1.5 font-semibold disabled:opacity-50 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-[#DCE7F8] px-3 py-1.5 font-semibold disabled:opacity-50 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Ticket Detail & Update Modal */}
      {activeTicket && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041229]/70 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-white border border-[#DCE7F8] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#DCE7F8] px-6 py-4 bg-[#061A3A] text-white shrink-0">
              <div>
                <h2 className="font-display text-base font-bold">
                  Support Ticket — {activeTicket.ticketRef}
                </h2>
                <p className="text-xs text-blue-200/80">
                  {activeTicket.selectedService}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                <p>
                  <span className="font-bold text-[#061A3A]">Customer:</span>{' '}
                  {activeTicket.fullName}
                </p>
                <p>
                  <span className="font-bold text-[#061A3A]">Mobile:</span>{' '}
                  {activeTicket.mobileNumber}
                </p>
                {activeTicket.emailAddress && (
                  <p>
                    <span className="font-bold text-[#061A3A]">Email:</span>{' '}
                    {activeTicket.emailAddress}
                  </p>
                )}
                <p>
                  <span className="font-bold text-[#061A3A]">Submitted:</span>{' '}
                  {formatFirestoreDate(activeTicket.createdAt)}
                </p>
              </div>

              <div className="rounded-xl border border-[#DCE7F8] bg-[#F4F8FF]/60 p-4">
                <p className="text-xs font-bold uppercase text-slate-500 mb-1">
                  Problem / Requirement Details
                </p>
                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {activeTicket.details}
                </p>
              </div>

              {isSafePublicUrl(activeTicket.attachmentUrl) && (
                <div className="rounded-xl border border-[#DCE7F8] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-bold uppercase text-slate-500">
                      Customer Uploaded Image (
                      {activeTicket.attachmentName || 'Attachment'})
                    </p>
                    <a
                      href={activeTicket.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={activeTicket.attachmentName || 'attachment'}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087BFF] hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Open / Download</span>
                    </a>
                  </div>
                  <img
                    src={activeTicket.attachmentUrl}
                    alt={activeTicket.attachmentName || 'Customer attachment'}
                    className="max-h-64 w-auto rounded-lg border border-[#DCE7F8] object-contain bg-[#F4F8FF]"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ticket-status"
                    className="block text-xs font-bold text-[#061A3A] mb-1.5"
                  >
                    Ticket Status
                  </label>
                  <select
                    id="ticket-status"
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as SupportStatus)
                    }
                    className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm font-semibold text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                  >
                    {SUPPORT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ticket-admin-notes"
                  className="block text-xs font-bold text-[#061A3A] mb-1.5"
                >
                  Internal Admin Notes
                </label>
                <textarea
                  id="ticket-admin-notes"
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Add technician assignment, parts needed, or follow-up notes..."
                  className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE7F8] bg-[#F4F8FF]/50 px-6 py-4 shrink-0">
              {buildCustomerWhatsAppHref(activeTicket.mobileNumber) ? (
                <a
                  href={
                    buildCustomerWhatsAppHref(
                      activeTicket.mobileNumber,
                      `Hello ${activeTicket.fullName}, regarding your support ticket ${activeTicket.ticketRef} at Prith Infotech:`,
                    ) || '#'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#128C4A] hover:bg-[#0F763E] px-4 py-2 text-xs font-semibold text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>WhatsApp Customer</span>
                </a>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTicket(null)}
                  className="rounded-full border border-[#DCE7F8] bg-white px-4 py-2 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSaveTicket()}
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-white btn-blue-glow cursor-pointer disabled:opacity-70"
                >
                  {saving && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Support Request?"
        description={`Are you sure you want to permanently delete support ticket ${deleteTarget?.ticketRef} (${deleteTarget?.fullName})?`}
        confirmLabel="Delete Ticket"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
