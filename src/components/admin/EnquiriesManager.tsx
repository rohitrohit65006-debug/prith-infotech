import { useMemo, useState } from 'react';
import {
  Eye,
  MessageCircle,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { deleteEnquiry, updateEnquiryStatus } from '../../lib/adminService';
import { extractReadableError } from '../../lib/firestoreErrors';
import type { EnquiryDoc, EnquiryStatus } from '../../types/cms';
import { ConfirmModal } from './ConfirmModal';
import {
  buildCustomerWhatsAppHref,
  formatFirestoreDate,
  getTimestampMillis,
} from './adminTypes';

interface EnquiriesManagerProps {
  enquiries: EnquiryDoc[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', message: string) => void;
}

const STATUS_OPTIONS: EnquiryStatus[] = ['New', 'Contacted', 'Completed'];
const PAGE_SIZE = 10;

export function EnquiriesManager({
  enquiries,
  onRefresh,
  onToast,
}: EnquiriesManagerProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState<
    'all' | 'today' | '7days' | '30days'
  >('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryDoc | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<EnquiryDoc | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const uniqueServices = useMemo(() => {
    const set = new Set(enquiries.map((e) => e.selectedService).filter(Boolean));
    return Array.from(set).sort();
  }, [enquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return enquiries
      .filter((item) => {
        if (statusFilter !== 'all' && item.status !== statusFilter) return false;
        if (
          serviceFilter !== 'all' &&
          item.selectedService !== serviceFilter
        ) {
          return false;
        }
        if (dateFilter !== 'all') {
          const ms = getTimestampMillis(item.createdAt);
          if (!ms) return false;
          if (dateFilter === 'today' && ms < startOfToday.getTime()) return false;
          if (dateFilter === '7days' && ms < now - 7 * 86400000) return false;
          if (dateFilter === '30days' && ms < now - 30 * 86400000) return false;
        }
        if (q) {
          const hay = `${item.fullName} ${item.phoneNumber} ${item.emailAddress} ${item.selectedService} ${item.message} ${item.referenceId}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const diff =
          getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
        return sortOrder === 'newest' ? diff : -diff;
      });
  }, [enquiries, search, statusFilter, serviceFilter, dateFilter, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    setBusyId(id);
    try {
      await updateEnquiryStatus(id, nextStatus);
      await onRefresh();
      onToast('success', `Enquiry status updated to ${nextStatus}.`);
    } catch (err) {
      onToast('error', extractReadableError(err, 'Failed to update enquiry.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteEnquiry(deleteTarget.id);
      if (selectedEnquiry?.id === deleteTarget.id) {
        setSelectedEnquiry(null);
      }
      setDeleteTarget(null);
      await onRefresh();
      onToast('success', 'Enquiry deleted.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Failed to delete enquiry.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="rounded-2xl bg-white border border-[#DCE7F8] p-4 sm:p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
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
            placeholder="Search name, phone, email, message..."
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 pl-10 pr-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={serviceFilter}
          onChange={(e) => {
            setServiceFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by service"
          className="rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
        >
          <option value="all">All Services</option>
          {uniqueServices.map((srv) => (
            <option key={srv} value={srv}>
              {srv}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'all' | EnquiryStatus);
            setPage(1);
          }}
          aria-label="Filter by status"
          className="rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(
                e.target.value as 'all' | 'today' | '7days' | '30days',
              );
              setPage(1);
            }}
            aria-label="Filter by date"
            className="flex-1 rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) =>
              setSortOrder(e.target.value as 'newest' | 'oldest')
            }
            aria-label="Sort order"
            className="rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-2.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-[#DCE7F8] shadow-xs overflow-hidden">
        {paginated.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No customer enquiries match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F8FF] border-b border-[#DCE7F8] text-xs font-bold uppercase tracking-wider text-[#061A3A]">
                <tr>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Service</th>
                  <th className="px-4 py-3.5">Message</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE7F8]/70">
                {paginated.map((item) => {
                  const waHref = buildCustomerWhatsAppHref(
                    item.phoneNumber,
                    `Hello ${item.fullName}, regarding your enquiry (${item.selectedService}) at Prith Infotech – Sale and Service:`,
                  );
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F4F8FF]/40 transition-colors"
                    >
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-bold text-[#061A3A]">
                          {item.fullName}
                        </p>
                        <p className="text-xs font-medium text-[#087BFF] tabular-nums">
                          {item.phoneNumber}
                        </p>
                        {item.emailAddress && (
                          <p className="text-xs text-slate-500 truncate max-w-[180px]">
                            {item.emailAddress}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span className="inline-block rounded-lg bg-[#F4F8FF] px-2.5 py-1 text-xs font-semibold text-[#061A3A]">
                          {item.selectedService}
                        </span>
                        <p className="mt-1 text-[11px] text-slate-400">
                          Source: {item.sourcePage}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top max-w-xs">
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {item.message}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top whitespace-nowrap text-xs text-slate-500">
                        {formatFirestoreDate(item.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <select
                          value={item.status}
                          disabled={busyId === item.id}
                          onChange={(e) =>
                            void handleStatusChange(
                              item.id,
                              e.target.value as EnquiryStatus,
                            )
                          }
                          aria-label={`Status for ${item.fullName}`}
                          className="rounded-lg border border-[#DCE7F8] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedEnquiry(item)}
                            title="View full enquiry"
                            aria-label="View full enquiry"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCE7F8] text-[#061A3A] hover:border-[#087BFF] hover:text-[#087BFF] cursor-pointer"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>

                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Chat with customer on WhatsApp"
                              aria-label="Chat with customer on WhatsApp"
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
                            title="Delete enquiry"
                            aria-label="Delete enquiry"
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
              Page {currentPage} of {totalPages} ({filtered.length} enquiries)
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

      {/* Enquiry Details Modal */}
      {selectedEnquiry && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041229]/70 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#DCE7F8] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#DCE7F8] px-6 py-4 bg-[#061A3A] text-white">
              <div>
                <h2 className="font-display text-base font-bold">
                  Enquiry Details
                </h2>
                <p className="text-xs text-blue-200/80">
                  Ref: {selectedEnquiry.referenceId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                aria-label="Close modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-100 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-3 text-sm">
              <p>
                <span className="font-bold text-[#061A3A]">Customer Name:</span>{' '}
                {selectedEnquiry.fullName}
              </p>
              <p>
                <span className="font-bold text-[#061A3A]">Phone:</span>{' '}
                <a
                  href={`tel:${selectedEnquiry.phoneNumber}`}
                  className="text-[#087BFF] hover:underline"
                >
                  {selectedEnquiry.phoneNumber}
                </a>
              </p>
              {selectedEnquiry.emailAddress && (
                <p>
                  <span className="font-bold text-[#061A3A]">Email:</span>{' '}
                  {selectedEnquiry.emailAddress}
                </p>
              )}
              <p>
                <span className="font-bold text-[#061A3A]">Service:</span>{' '}
                {selectedEnquiry.selectedService}
              </p>
              <p>
                <span className="font-bold text-[#061A3A]">Submitted:</span>{' '}
                {formatFirestoreDate(selectedEnquiry.createdAt)}
              </p>
              <div className="rounded-xl border border-[#DCE7F8] bg-[#F4F8FF]/60 p-4">
                <p className="text-xs font-bold uppercase text-slate-500 mb-1">
                  Customer Message
                </p>
                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {selectedEnquiry.message}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#DCE7F8] bg-[#F4F8FF]/50 px-6 py-4">
              {buildCustomerWhatsAppHref(selectedEnquiry.phoneNumber) && (
                <a
                  href={
                    buildCustomerWhatsAppHref(
                      selectedEnquiry.phoneNumber,
                      `Hello ${selectedEnquiry.fullName}, regarding your enquiry at Prith Infotech:`,
                    ) || '#'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#128C4A] hover:bg-[#0F763E] px-4 py-2 text-xs font-semibold text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Open WhatsApp Chat</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="rounded-full border border-[#DCE7F8] bg-white px-4 py-2 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Customer Enquiry?"
        description={`Are you sure you want to permanently delete the enquiry from "${deleteTarget?.fullName}"? This cannot be undone.`}
        confirmLabel="Delete Enquiry"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
