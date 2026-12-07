import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import { PageMeta } from '../../components/common/PageMeta';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminUsersManager } from '../../components/admin/AdminUsersManager';
import { BusinessSettingsForm } from '../../components/admin/BusinessSettingsForm';
import { EnquiriesManager } from '../../components/admin/EnquiriesManager';
import { FaqsManager } from '../../components/admin/FaqsManager';
import { GalleryManager } from '../../components/admin/GalleryManager';
import { OverviewSection } from '../../components/admin/OverviewSection';
import { SeoSettingsForm } from '../../components/admin/SeoSettingsForm';
import { ServicesManager } from '../../components/admin/ServicesManager';
import { SupportManager } from '../../components/admin/SupportManager';
import type { AdminSectionId } from '../../components/admin/adminTypes';
import { useAuth } from '../../context/AuthContext';
import { useSiteData } from '../../context/SiteDataContext';
import {
  fetchAllAdminsAndInvites,
  fetchAllEnquiries,
  fetchAllFaqsAdmin,
  fetchAllGalleryAdmin,
  fetchAllServicesAdmin,
  fetchAllSupportRequests,
} from '../../lib/adminService';
import { extractReadableError } from '../../lib/firestoreErrors';
import type {
  AdminInviteDoc,
  AdminUserDoc,
  EnquiryDoc,
  FaqDoc,
  GalleryItemDoc,
  ServiceDoc,
  SupportRequestDoc,
} from '../../types/cms';

export function AdminDashboardPage() {
  const { isSuperAdmin } = useAuth();
  const {
    business,
    seo,
    services: livePublicServices,
    galleryItems: livePublicGallery,
  } = useSiteData();

  const [activeSection, setActiveSection] =
    useState<AdminSectionId>('dashboard');

  const [enquiries, setEnquiries] = useState<EnquiryDoc[]>([]);
  const [supportRequests, setSupportRequests] = useState<SupportRequestDoc[]>(
    [],
  );
  const [adminServices, setAdminServices] = useState<ServiceDoc[]>([]);
  const [adminGallery, setAdminGallery] = useState<GalleryItemDoc[]>([]);
  const [adminFaqs, setAdminFaqs] = useState<FaqDoc[]>([]);
  const [admins, setAdmins] = useState<AdminUserDoc[]>([]);
  const [invites, setInvites] = useState<AdminInviteDoc[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showToast = useCallback(
    (type: 'success' | 'error', message: string) => {
      setToast({ type, message });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadAllAdminData = useCallback(
    async (isBackground = false) => {
      if (isBackground) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setLoadError(null);

      try {
        const [enq, sup, srv, gal, fq] = await Promise.all([
          fetchAllEnquiries(),
          fetchAllSupportRequests(),
          fetchAllServicesAdmin(),
          fetchAllGalleryAdmin(),
          fetchAllFaqsAdmin(),
        ]);

        setEnquiries(enq);
        setSupportRequests(sup);
        setAdminServices(srv);
        setAdminGallery(gal);
        setAdminFaqs(fq);

        if (isSuperAdmin) {
          const { admins: adminRows, invites: inviteRows } =
            await fetchAllAdminsAndInvites();
          setAdmins(adminRows);
          setInvites(inviteRows);
        }
      } catch (error) {
        setLoadError(
          extractReadableError(
            error,
            'Unable to load admin records from Firestore.',
          ),
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [isSuperAdmin],
  );

  useEffect(() => {
    void loadAllAdminData(false);
  }, [loadAllAdminData]);

  const handleRefresh = useCallback(async () => {
    await loadAllAdminData(true);
  }, [loadAllAdminData]);

  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;
  const pendingSupportCount = supportRequests.filter(
    (s) =>
      s.status === 'New' ||
      s.status === 'Pending' ||
      s.status === 'In Progress',
  ).length;

  const effectiveServices =
    adminServices.length > 0 ? adminServices : livePublicServices;
  const effectiveGallery =
    adminGallery.length > 0 ? adminGallery : livePublicGallery;

  return (
    <>
      <PageMeta
        title="Admin Dashboard | Prith Infotech – Sale and Service"
        description="Manage enquiries, support requests, services, work gallery, FAQs, business settings, and SEO for Prith Infotech."
      />

      <AdminLayout
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        newEnquiriesCount={newEnquiriesCount}
        pendingSupportCount={pendingSupportCount}
      >
        {/* Top Action & Status Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Connected to Cloud Firestore &middot; Real-time public site sync
            enabled
          </p>
          <button
            type="button"
            disabled={loading || refreshing}
            onClick={() => void handleRefresh()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE7F8] bg-white px-4 py-1.5 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] hover:text-[#087BFF] transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh Data</span>
          </button>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`mb-5 rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 shadow-xs ${
              toast.type === 'success'
                ? 'border-[#128C4A]/30 bg-emerald-50 text-[#0F763E]'
                : 'border-[#F20D20]/30 bg-red-50 text-[#F20D20]'
            }`}
          >
            <span className="flex items-center gap-2">
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{toast.message}</span>
            </span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="cursor-pointer opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Load Error State */}
        {loadError && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-[#F20D20]/30 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="h-5 w-5 text-[#F20D20] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold text-[#061A3A]">
                  Unable to load some admin data
                </p>
                <p className="text-xs text-slate-600 mt-0.5">{loadError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void loadAllAdminData(false)}
              className="inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-semibold text-white btn-blue-glow cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* Main Section Body */}
        {loading ? (
          <div className="rounded-2xl bg-white border border-[#DCE7F8] p-16 text-center shadow-xs space-y-3">
            <Loader2
              className="mx-auto h-8 w-8 animate-spin text-[#087BFF]"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-[#061A3A]">
              Loading Prith Infotech Admin Data...
            </p>
          </div>
        ) : (
          <>
            {activeSection === 'dashboard' && (
              <OverviewSection
                enquiries={enquiries}
                supportRequests={supportRequests}
                services={effectiveServices}
                galleryItems={effectiveGallery}
                onNavigate={setActiveSection}
              />
            )}

            {activeSection === 'enquiries' && (
              <EnquiriesManager
                enquiries={enquiries}
                onRefresh={handleRefresh}
                onToast={showToast}
              />
            )}

            {activeSection === 'support' && (
              <SupportManager
                requests={supportRequests}
                onRefresh={handleRefresh}
                onToast={showToast}
              />
            )}

            {activeSection === 'services' && (
              <ServicesManager
                services={adminServices}
                onRefresh={handleRefresh}
                onToast={showToast}
              />
            )}

            {activeSection === 'gallery' && (
              <GalleryManager
                items={adminGallery}
                onRefresh={handleRefresh}
                onToast={showToast}
              />
            )}

            {activeSection === 'faqs' && (
              <FaqsManager
                faqs={adminFaqs}
                onRefresh={handleRefresh}
                onToast={showToast}
              />
            )}

            {activeSection === 'business' && (
              <BusinessSettingsForm current={business} onToast={showToast} />
            )}

            {activeSection === 'seo' && (
              <SeoSettingsForm current={seo} onToast={showToast} />
            )}

            {activeSection === 'admins' && (
              <AdminUsersManager
                admins={admins}
                invites={invites}
                onRefresh={handleRefresh}
                onToast={showToast}
              />
            )}
          </>
        )}
      </AdminLayout>
    </>
  );
}
