import type { Timestamp } from 'firebase/firestore';

export type AdminRole = 'super_admin' | 'admin';
export type AdminStatus = 'active' | 'disabled';

export interface AdminUserDoc {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  status: AdminStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AdminInviteDoc {
  id: string;
  email: string;
  displayName: string;
  role: AdminRole;
  status: 'pending' | 'claimed' | 'revoked';
  invitedBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Completed';

export interface EnquiryDoc {
  id: string;
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  selectedService: string;
  message: string;
  sourcePage: 'home' | 'contact';
  status: EnquiryStatus;
  referenceId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type SupportStatus =
  | 'New'
  | 'Pending'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export interface SupportRequestDoc {
  id: string;
  fullName: string;
  mobileNumber: string;
  emailAddress: string;
  selectedService: string;
  details: string;
  attachmentUrl: string;
  attachmentName: string;
  status: SupportStatus;
  adminNotes: string;
  ticketRef: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type ServiceCategory = 'core' | 'computer' | 'printer' | 'it';

export interface ServiceDoc {
  id: string;
  title: string;
  category: ServiceCategory;
  description: string;
  imageUrl: string;
  includes: string[];
  active: boolean;
  displayOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type GalleryCategory =
  | 'shop'
  | 'cctv'
  | 'laptop_computer'
  | 'printer'
  | 'other';

export interface GalleryItemDoc {
  id: string;
  title: string;
  description: string;
  category: GalleryCategory;
  imageUrl: string;
  alt: string;
  active: boolean;
  displayOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type FaqCategoryId =
  | 'cctv-installation'
  | 'cctv-repairing'
  | 'laptop-computer'
  | 'printer-xerox'
  | 'general';

export interface FaqDoc {
  id: string;
  categoryId: FaqCategoryId;
  categoryHeading: string;
  question: string;
  answer: string;
  active: boolean;
  displayOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface BusinessSettingsData {
  businessName: string;
  phone: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  whatsappDefaultMessage: string;
  address: string;
  landmark: string;
  email: string;
  openingHours: string;
  websiteUrl: string;
  businessDescription: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectionsUrl: string;
  googleMapsSearchUrl: string;
  logoUrl: string;
}

export interface SeoSettingsData {
  homeTitle: string;
  homeDescription: string;
  aboutTitle: string;
  aboutDescription: string;
  servicesTitle: string;
  servicesDescription: string;
  faqTitle: string;
  faqDescription: string;
  contactTitle: string;
  contactDescription: string;
  supportTitle: string;
  supportDescription: string;
}
