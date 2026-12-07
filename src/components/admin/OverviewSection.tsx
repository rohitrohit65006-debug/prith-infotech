import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Images,
  Inbox,
  LifeBuoy,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type {
  EnquiryDoc,
  GalleryItemDoc,
  ServiceDoc,
  SupportRequestDoc,
} from '../../types/cms';
import {
  formatFirestoreDate,
  getTimestampMillis,
  type AdminSectionId,
} from './adminTypes';

interface OverviewSectionProps {
  enquiries: EnquiryDoc[];
  supportRequests: SupportRequestDoc[];
  services: ServiceDoc[];
  galleryItems: GalleryItemDoc[];
  onNavigate: (section: AdminSectionId) => void;
}

export function OverviewSection({
  enquiries,
  supportRequests,
  services,
  galleryItems,
  onNavigate,
}: OverviewSectionProps) {
  const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
  const pendingRequests = supportRequests.filter(
    (s) =>
      s.status === 'New' ||
      s.status === 'Pending' ||
      s.status === 'In Progress',
  ).length;
  const completedRequests = supportRequests.filter(
    (s) => s.status === 'Completed',
  ).length;

  const statCards: {
    label: string;
    value: number;
    icon: typeof Inbox;
    accent: string;
    target: AdminSectionId;
  }[] = [
    {
      label: 'Total Customer Enquiries',
      value: enquiries.length,
      icon: Inbox,
      accent: 'text-[#087BFF] bg-[#F4F8FF]',
      target: 'enquiries',
    },
    {
      label: 'New Enquiries',
      value: newEnquiries,
      icon: Sparkles,
      accent: 'text-[#F20D20] bg-red-50',
      target: 'enquiries',
    },
    {
      label: 'Total Support Requests',
      value: supportRequests.length,
      icon: LifeBuoy,
      accent: 'text-[#087BFF] bg-[#F4F8FF]',
      target: 'support',
    },
    {
      label: 'Pending Support Requests',
      value: pendingRequests,
      icon: Clock,
      accent: 'text-amber-600 bg-amber-50',
      target: 'support',
    },
    {
      label: 'Completed Support Requests',
      value: completedRequests,
      icon: CheckCircle2,
      accent: 'text-[#128C4A] bg-emerald-50',
      target: 'support',
    },
    {
      label: 'Total Services',
      value: services.length,
      icon: Wrench,
      accent: 'text-[#061A3A] bg-[#F4F8FF]',
      target: 'services',
    },
    {
      label: 'Total Gallery Images',
      value: galleryItems.length,
      icon: Images,
      accent: 'text-[#087BFF] bg-[#F4F8FF]',
      target: 'gallery',
    },
  ];

  const recentActivity = [
    ...enquiries.map((item) => ({
      id: `enq-${item.id}`,
      kind: 'Enquiry' as const,
      title: `${item.fullName} — ${item.selectedService}`,
      subtitle: item.phoneNumber,
      status: item.status,
      createdAt: item.createdAt,
      millis: getTimestampMillis(item.createdAt),
      target: 'enquiries' as AdminSectionId,
    })),
    ...supportRequests.map((item) => ({
      id: `sup-${item.id}`,
      kind: 'Support' as const,
      title: `${item.fullName} — ${item.selectedService}`,
      subtitle: `${item.ticketRef} · ${item.mobileNumber}`,
      status: item.status,
      createdAt: item.createdAt,
      millis: getTimestampMillis(item.createdAt),
      target: 'support' as AdminSectionId,
    })),
  ]
    .sort((a, b) => b.millis - a.millis)
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="rounded-2xl bg-white border border-[#DCE7F8] p-5 text-left shadow-xs hover:border-[#087BFF]/50 hover:shadow-md transition-all cursor-pointer flex items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-500">
                  {card.label}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#061A3A] tabular-nums">
                  {card.value}
                </p>
              </div>
              <span
                className={`inline-flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${card.accent}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-[#DCE7F8] shadow-xs overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#DCE7F8] px-6 py-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#061A3A]">
                Recent Activity
              </h2>
              <p className="text-xs text-slate-500">
                Latest live customer enquiries and support tickets from Firestore
              </p>
            </div>
          </div>

          {recentActivity.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No customer enquiries or support requests have been submitted yet.
              Live submissions from the website forms will appear here
              automatically.
            </div>
          ) : (
            <ul className="divide-y divide-[#DCE7F8]/70">
              {recentActivity.map((item) => (
                <li
                  key={item.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F4F8FF]/50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          item.kind === 'Enquiry'
                            ? 'bg-[#F4F8FF] text-[#087BFF]'
                            : 'bg-red-50 text-[#F20D20]'
                        }`}
                      >
                        {item.kind}
                      </span>
                      <p className="text-sm font-bold text-[#061A3A] truncate">
                        {item.title}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.subtitle} &middot; {formatFirestoreDate(item.createdAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="rounded-lg border border-[#DCE7F8] bg-[#F4F8FF] px-2.5 py-1 text-xs font-semibold text-[#061A3A]">
                      {item.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.target)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#087BFF] hover:underline cursor-pointer"
                    >
                      <span>Open</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-[#DCE7F8] p-6 shadow-xs space-y-4">
          <h2 className="font-display text-base font-bold text-[#061A3A]">
            Quick Management Links
          </h2>
          <div className="space-y-2.5">
            {(
              [
                {
                  id: 'enquiries',
                  title: 'Manage Enquiries',
                  desc: 'Review Contact & Home enquiry leads',
                },
                {
                  id: 'support',
                  title: 'Manage Support Tickets',
                  desc: 'Update status, notes & attachments',
                },
                {
                  id: 'services',
                  title: 'Edit Website Services',
                  desc: 'Update services shown on /services',
                },
                {
                  id: 'gallery',
                  title: 'Home Work Gallery',
                  desc: 'Upload & reorder Home page photos',
                },
                {
                  id: 'business',
                  title: 'Business & WhatsApp Info',
                  desc: 'Edit phone, WhatsApp, address & logo',
                },
                {
                  id: 'seo',
                  title: 'SEO Meta Settings',
                  desc: 'Update titles & descriptions per page',
                },
              ] as const
            ).map((shortcut) => (
              <button
                key={shortcut.id}
                type="button"
                onClick={() => onNavigate(shortcut.id)}
                className="w-full rounded-xl border border-[#DCE7F8] bg-[#F4F8FF]/50 hover:bg-[#F4F8FF] hover:border-[#087BFF]/45 px-4 py-3 text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#061A3A]">
                    {shortcut.title}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {shortcut.desc}
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 text-[#087BFF] shrink-0"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
