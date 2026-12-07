import type { Timestamp } from 'firebase/firestore';

export type AdminSectionId =
  | 'dashboard'
  | 'enquiries'
  | 'support'
  | 'services'
  | 'gallery'
  | 'faqs'
  | 'business'
  | 'seo'
  | 'admins';

export function formatFirestoreDate(ts?: Timestamp | null): string {
  if (!ts) return '—';
  try {
    const date = typeof ts.toDate === 'function' ? ts.toDate() : null;
    if (!date) return '—';
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export function getTimestampMillis(ts?: Timestamp | null): number {
  if (!ts) return 0;
  try {
    return typeof ts.toMillis === 'function' ? ts.toMillis() : 0;
  } catch {
    return 0;
  }
}

export function buildCustomerWhatsAppHref(
  rawPhone: string,
  prefillMessage?: string,
): string | null {
  const digits = rawPhone.replace(/[^\d]/g, '');
  if (!digits) return null;
  let normalized = digits;
  if (normalized.length === 10) {
    normalized = `91${normalized}`;
  } else if (normalized.length === 11 && normalized.startsWith('0')) {
    normalized = `91${normalized.slice(1)}`;
  }
  const encoded = encodeURIComponent(prefillMessage || 'Hello from Prith Infotech – Sale and Service.');
  return `https://wa.me/${normalized}?text=${encoded}`;
}
