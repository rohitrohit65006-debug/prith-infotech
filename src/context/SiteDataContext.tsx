import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_SEO_SETTINGS,
  INITIAL_FAQS_DATA,
  INITIAL_GALLERY_DATA,
  INITIAL_SERVICES_DATA,
} from '../data/defaultCmsData';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrors';
import type {
  BusinessSettingsData,
  FaqDoc,
  GalleryItemDoc,
  SeoSettingsData,
  ServiceDoc,
} from '../types/cms';

export function isSafePublicUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildWhatsAppHref(
  whatsappNumber: string,
  defaultMessage: string,
  customMessage?: string,
): string | null {
  const sanitized = whatsappNumber.replace(/[^\d]/g, '');
  if (!sanitized) return null;
  const encoded = encodeURIComponent(customMessage ?? defaultMessage);
  return `https://wa.me/${sanitized}?text=${encoded}`;
}

export interface SubmitEnquiryInput {
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  selectedService: string;
  message: string;
  sourcePage: 'home' | 'contact';
}

export interface SubmitSupportInput {
  fullName: string;
  mobileNumber: string;
  emailAddress: string;
  selectedService: string;
  details: string;
  attachmentUrl: string;
  attachmentName: string;
}

interface SiteDataContextValue {
  business: BusinessSettingsData;
  seo: SeoSettingsData;
  services: ServiceDoc[];
  galleryItems: GalleryItemDoc[];
  faqs: FaqDoc[];
  cmsLoaded: boolean;
  whatsappUrl: string | null;
  getWhatsAppUrl: (customMessage?: string) => string | null;
  submitEnquiry: (input: SubmitEnquiryInput) => Promise<{ referenceId: string }>;
  submitSupportRequest: (
    input: SubmitSupportInput,
  ) => Promise<{ ticketRef: string }>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [business, setBusiness] = useState<BusinessSettingsData>(
    DEFAULT_BUSINESS_SETTINGS,
  );
  const [seo, setSeo] = useState<SeoSettingsData>(DEFAULT_SEO_SETTINGS);
  const [firestoreServices, setFirestoreServices] = useState<ServiceDoc[] | null>(
    null,
  );
  const [firestoreGallery, setFirestoreGallery] = useState<
    GalleryItemDoc[] | null
  >(null);
  const [firestoreFaqs, setFirestoreFaqs] = useState<FaqDoc[] | null>(null);
  const [cmsLoaded, setCmsLoaded] = useState(false);

  useEffect(() => {
    const unsubBusiness = onSnapshot(
      doc(db, 'settings', 'business'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<BusinessSettingsData>;
          setBusiness({
            ...DEFAULT_BUSINESS_SETTINGS,
            ...data,
          });
        }
        setCmsLoaded(true);
      },
      (error) => {
        console.warn('Business settings listener fallback active:', error.message);
        setCmsLoaded(true);
      },
    );

    const unsubSeo = onSnapshot(
      doc(db, 'settings', 'seo'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SeoSettingsData>;
          setSeo({
            ...DEFAULT_SEO_SETTINGS,
            ...data,
          });
        }
      },
      (error) => {
        console.warn('SEO settings listener fallback active:', error.message);
      },
    );

    const servicesQuery = query(
      collection(db, 'services'),
      where('active', '==', true),
      limit(100),
    );
    const unsubServices = onSnapshot(
      servicesQuery,
      (snap) => {
        if (snap.empty) {
          setFirestoreServices(null);
          return;
        }
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceDoc, 'id'>) }))
          .sort((a, b) => a.displayOrder - b.displayOrder);
        setFirestoreServices(rows);
      },
      (error) => {
        console.warn('Services listener fallback active:', error.message);
      },
    );

    const galleryQuery = query(
      collection(db, 'galleryItems'),
      where('active', '==', true),
      limit(100),
    );
    const unsubGallery = onSnapshot(
      galleryQuery,
      (snap) => {
        if (snap.empty) {
          setFirestoreGallery(null);
          return;
        }
        const rows = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<GalleryItemDoc, 'id'>),
          }))
          .sort((a, b) => a.displayOrder - b.displayOrder);
        setFirestoreGallery(rows);
      },
      (error) => {
        console.warn('Gallery listener fallback active:', error.message);
      },
    );

    const faqsQuery = query(
      collection(db, 'faqs'),
      where('active', '==', true),
      limit(150),
    );
    const unsubFaqs = onSnapshot(
      faqsQuery,
      (snap) => {
        if (snap.empty) {
          setFirestoreFaqs(null);
          return;
        }
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqDoc, 'id'>) }))
          .sort((a, b) => a.displayOrder - b.displayOrder);
        setFirestoreFaqs(rows);
      },
      (error) => {
        console.warn('FAQs listener fallback active:', error.message);
      },
    );

    return () => {
      unsubBusiness();
      unsubSeo();
      unsubServices();
      unsubGallery();
      unsubFaqs();
    };
  }, []);

  const services = useMemo<ServiceDoc[]>(
    () => firestoreServices ?? INITIAL_SERVICES_DATA,
    [firestoreServices],
  );

  const galleryItems = useMemo<GalleryItemDoc[]>(
    () => firestoreGallery ?? INITIAL_GALLERY_DATA,
    [firestoreGallery],
  );

  const faqs = useMemo<FaqDoc[]>(
    () => firestoreFaqs ?? INITIAL_FAQS_DATA,
    [firestoreFaqs],
  );

  const getWhatsAppUrl = useCallback(
    (customMessage?: string) =>
      buildWhatsAppHref(
        business.whatsappNumber,
        business.whatsappDefaultMessage,
        customMessage,
      ),
    [business.whatsappNumber, business.whatsappDefaultMessage],
  );

  const whatsappUrl = useMemo(() => getWhatsAppUrl(), [getWhatsAppUrl]);

  const submitEnquiry = useCallback(async (input: SubmitEnquiryInput) => {
    const id = `enq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const referenceId = `PI-${Date.now().toString().slice(-6)}`;
    const path = `enquiries/${id}`;

    try {
      await setDoc(doc(db, 'enquiries', id), {
        fullName: input.fullName.trim().slice(0, 120),
        phoneNumber: input.phoneNumber.trim().slice(0, 25),
        emailAddress: input.emailAddress.trim().slice(0, 180),
        selectedService: input.selectedService.trim().slice(0, 120),
        message: input.message.trim().slice(0, 2000),
        sourcePage: input.sourcePage,
        status: 'New',
        referenceId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { referenceId };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }, []);

  const submitSupportRequest = useCallback(async (input: SubmitSupportInput) => {
    const id = `sup_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const ticketRef = `SUP-${Date.now().toString().slice(-6)}`;
    const path = `supportRequests/${id}`;

    try {
      await setDoc(doc(db, 'supportRequests', id), {
        fullName: input.fullName.trim().slice(0, 120),
        mobileNumber: input.mobileNumber.trim().slice(0, 25),
        emailAddress: input.emailAddress.trim().slice(0, 180),
        selectedService: input.selectedService.trim().slice(0, 120),
        details: input.details.trim().slice(0, 3000),
        attachmentUrl: isSafePublicUrl(input.attachmentUrl)
          ? input.attachmentUrl.trim().slice(0, 2000)
          : '',
        attachmentName: input.attachmentName.trim().slice(0, 260),
        status: 'New',
        adminNotes: '',
        ticketRef,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { ticketRef };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }, []);

  return (
    <SiteDataContext.Provider
      value={{
        business,
        seo,
        services,
        galleryItems,
        faqs,
        cmsLoaded,
        whatsappUrl,
        getWhatsAppUrl,
        submitEnquiry,
        submitSupportRequest,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider');
  }
  return ctx;
}
