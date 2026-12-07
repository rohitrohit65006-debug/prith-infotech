/**
 * Centralized Contact, Location, Google Maps & Social Configuration for Prith Infotech.
 *
 * All WhatsApp, Shop Address, and Google Maps links across the website read from this file.
 */
export const CONTACT_CONFIG = {
  businessName: 'Prith Infotech – Sale and Service',
  phone: '',
  whatsappNumber: '919905361747',
  whatsappDisplay: '+91 9905361747',
  whatsappDefaultMessage: 'How may I help you?',
  email: '',
  address: 'Binod Bihari Chowk, Nawadih, Dhanbad, Jharkhand, India.',
  landmark: 'Near Binod Bihari Chowk.',
  openingHours: '',
  googleMapsEmbedUrl:
    'https://www.google.com/maps?q=Binod%20Bihari%20Chowk%2C%20Nawadih%2C%20Dhanbad%2C%20Jharkhand%2C%20India&output=embed',
  googleMapsDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=Binod%20Bihari%20Chowk%2C%20Nawadih%2C%20Dhanbad%2C%20Jharkhand%2C%20India',
  googleMapsSearchUrl:
    'https://www.google.com/maps/search/?api=1&query=Binod%20Bihari%20Chowk%2C%20Nawadih%2C%20Dhanbad%2C%20Jharkhand%2C%20India',
  socialLinks: {
    facebook: '',
    instagram: '',
    youtube: '',
  },
} as const;

export function isPhoneConfigured(): boolean {
  return CONTACT_CONFIG.phone.trim().length > 0;
}

export function isWhatsAppConfigured(): boolean {
  return CONTACT_CONFIG.whatsappNumber.trim().length > 0;
}

export function getWhatsAppUrl(customMessage?: string): string | null {
  const sanitized = CONTACT_CONFIG.whatsappNumber.replace(/[^\d]/g, '');
  if (!sanitized) {
    return null;
  }
  const message = encodeURIComponent(
    customMessage ?? CONTACT_CONFIG.whatsappDefaultMessage,
  );
  return `https://wa.me/${sanitized}?text=${message}`;
}

export function hasAnyContactDetails(): boolean {
  return Boolean(
    CONTACT_CONFIG.phone.trim() ||
      CONTACT_CONFIG.email.trim() ||
      CONTACT_CONFIG.address.trim() ||
      CONTACT_CONFIG.openingHours.trim(),
  );
}

export function hasAnySocialLinks(): boolean {
  return Boolean(
    CONTACT_CONFIG.socialLinks.facebook.trim() ||
      CONTACT_CONFIG.socialLinks.instagram.trim() ||
      CONTACT_CONFIG.socialLinks.youtube.trim(),
  );
}
