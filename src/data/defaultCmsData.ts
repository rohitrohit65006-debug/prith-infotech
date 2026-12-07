import { CONTACT_CONFIG } from '../config/contact';
import { MEDIA_ASSETS } from '../config/media';
import type {
  BusinessSettingsData,
  FaqCategoryId,
  FaqDoc,
  GalleryItemDoc,
  SeoSettingsData,
  ServiceDoc,
} from '../types/cms';

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettingsData = {
  businessName: CONTACT_CONFIG.businessName,
  phone: '9905361747',
  whatsappNumber: CONTACT_CONFIG.whatsappNumber,
  whatsappDisplay: CONTACT_CONFIG.whatsappDisplay,
  whatsappDefaultMessage: CONTACT_CONFIG.whatsappDefaultMessage,
  address: CONTACT_CONFIG.address,
  landmark: CONTACT_CONFIG.landmark,
  email: CONTACT_CONFIG.email,
  openingHours: CONTACT_CONFIG.openingHours,
  websiteUrl: '',
  businessDescription:
    'CCTV Installation & Repairing, Computer & Laptop Repair, Printer, Xerox, and All Type of IT Services Under One Roof.',
  googleMapsEmbedUrl: CONTACT_CONFIG.googleMapsEmbedUrl,
  googleMapsDirectionsUrl: CONTACT_CONFIG.googleMapsDirectionsUrl,
  googleMapsSearchUrl: CONTACT_CONFIG.googleMapsSearchUrl,
  logoUrl: '',
};

export const DEFAULT_SEO_SETTINGS: SeoSettingsData = {
  homeTitle:
    'Prith Infotech | Sale and Service — Your Complete IT Solution Partner',
  homeDescription:
    'CCTV Installation & Repairing, Computer & Laptop Repair, Printer, Xerox, and All Type of IT Services Under One Roof.',
  aboutTitle: 'About Us | Prith Infotech — Sale and Service',
  aboutDescription:
    'Prith Infotech is your trusted destination for CCTV installation, CCTV repairing, laptop servicing, computer repairing, and complete IT solutions.',
  servicesTitle:
    'Our Professional Services | Prith Infotech — Sale and Service',
  servicesDescription:
    'Complete CCTV, Laptop, Computer and IT Solutions Under One Roof. CCTV camera installation, CCTV repairing, laptop servicing, computer repair, printer & Xerox services.',
  faqTitle:
    'Frequently Asked Questions | Prith Infotech — Sale and Service',
  faqDescription:
    'Find answers to your questions about Prith Infotech CCTV installation, CCTV repairing, laptop repairing, computer servicing, printer repair, and Xerox services.',
  contactTitle: 'Contact Us | Prith Infotech — Sale and Service',
  contactDescription:
    'Get in touch with Prith Infotech for CCTV camera installation, CCTV repairing, laptop servicing, computer repair, printer & Xerox, or general IT support.',
  supportTitle: 'Get Support | Prith Infotech — Technical Assistance',
  supportDescription:
    'Get technical assistance for CCTV cameras, laptops, computers, printers and other IT services at Prith Infotech.',
};

export const INITIAL_SERVICES_DATA: Omit<ServiceDoc, 'createdAt' | 'updatedAt'>[] =
  [
    {
      id: 'cctv-camera-installation',
      title: 'CCTV Camera Installation',
      category: 'core',
      description:
        'Get professional CCTV camera installation for your home, shop, office and business.',
      imageUrl: MEDIA_ASSETS.serviceImages.cctvInstallation,
      includes: [
        'Indoor CCTV Camera Installation',
        'Outdoor CCTV Camera Installation',
        'CCTV Camera Positioning',
        'DVR and NVR Installation',
        'Camera Wiring and Connectivity',
        'CCTV System Configuration',
        'Mobile Viewing Setup',
      ],
      active: true,
      displayOrder: 1,
    },
    {
      id: 'cctv-camera-repairing',
      title: 'CCTV Camera Repairing',
      category: 'core',
      description:
        'Get technical troubleshooting and repairing support for CCTV cameras and surveillance systems.',
      imageUrl: MEDIA_ASSETS.serviceImages.cctvRepairing,
      includes: [
        'CCTV Camera Repairing',
        'Camera Not Working Issues',
        'Camera Connectivity Problems',
        'DVR/NVR Troubleshooting',
        'CCTV Power Supply Issues',
        'Camera Wiring Problems',
        'CCTV System Checking',
      ],
      active: true,
      displayOrder: 2,
    },
    {
      id: 'laptop-repairing',
      title: 'Laptop Repairing',
      category: 'core',
      description:
        'Complete laptop servicing and troubleshooting solutions for common hardware and software issues.',
      imageUrl: MEDIA_ASSETS.serviceImages.laptopRepairing,
      includes: [
        'Laptop Hardware Troubleshooting',
        'Laptop Cleaning and Servicing',
        'Laptop Keyboard Issues',
        'Laptop Display Issues',
        'Charging and Power Problems',
        'Software Troubleshooting',
        'General Laptop Repairing',
      ],
      active: true,
      displayOrder: 3,
    },
    {
      id: 'computer-desktop-repairing',
      title: 'Computer / Desktop Repairing',
      category: 'computer',
      description:
        'Desktop computer diagnostics, component replacement, OS setup, and system servicing.',
      imageUrl: MEDIA_ASSETS.serviceImages.desktopComputer,
      includes: [],
      active: true,
      displayOrder: 4,
    },
    {
      id: 'cpu-repairing',
      title: 'CPU Repairing',
      category: 'computer',
      description:
        'Power supply, motherboard, RAM, cooling fan, and internal CPU hardware repairing.',
      imageUrl: MEDIA_ASSETS.serviceImages.cpu,
      includes: [],
      active: true,
      displayOrder: 5,
    },
    {
      id: 'monitor-repairing',
      title: 'Monitor Repairing',
      category: 'computer',
      description:
        'Display power board troubleshooting, screen cable fixes, and LED/LCD monitor servicing.',
      imageUrl: MEDIA_ASSETS.serviceImages.monitor,
      includes: [],
      active: true,
      displayOrder: 6,
    },
    {
      id: 'keyboard-repairing',
      title: 'Keyboard Repairing',
      category: 'computer',
      description:
        'Laptop and desktop keyboard fault checking, key fixes, and replacement support.',
      imageUrl: MEDIA_ASSETS.serviceImages.keyboard,
      includes: [],
      active: true,
      displayOrder: 7,
    },
    {
      id: 'printer-repairing',
      title: 'Printer Repairing',
      category: 'printer',
      description: 'Printer troubleshooting and repair support.',
      imageUrl: MEDIA_ASSETS.serviceImages.xeroxPrinter,
      includes: [],
      active: true,
      displayOrder: 8,
    },
    {
      id: 'xerox-photocopy',
      title: 'Xerox / Photocopy',
      category: 'printer',
      description: 'Photocopy and Xerox services.',
      imageUrl: MEDIA_ASSETS.shopPhotoSrc,
      includes: [],
      active: true,
      displayOrder: 9,
    },
    {
      id: 'document-printing',
      title: 'Document Printing',
      category: 'printer',
      description: 'Printing solutions for documents and other requirements.',
      imageUrl: MEDIA_ASSETS.serviceImages.xeroxPrinter,
      includes: [],
      active: true,
      displayOrder: 10,
    },
    {
      id: 'computer-accessories',
      title: 'Computer Accessories',
      category: 'it',
      description:
        'Essential computer peripherals, cables, keyboards, mice, and hardware accessories.',
      imageUrl: MEDIA_ASSETS.serviceImages.keyboard,
      includes: [],
      active: true,
      displayOrder: 11,
    },
    {
      id: 'other-it-support',
      title: 'Other IT Support',
      category: 'it',
      description:
        'General technical troubleshooting, desktop assembly, software help, and IT support.',
      imageUrl: MEDIA_ASSETS.heroTechCompositeSrc,
      includes: [],
      active: true,
      displayOrder: 12,
    },
  ];

export const INITIAL_GALLERY_DATA: Omit<
  GalleryItemDoc,
  'createdAt' | 'updatedAt'
>[] = [
  {
    id: 'work-1',
    title: 'CCTV Camera Installation',
    description: 'HD CCTV dome and bullet camera installation',
    category: 'cctv',
    imageUrl: MEDIA_ASSETS.serviceImages.cctvInstallation,
    alt: 'HD CCTV dome and bullet camera installation',
    active: true,
    displayOrder: 1,
  },
  {
    id: 'work-2',
    title: 'Computer Setup',
    description: 'Clean desktop computer and monitor workstation setup',
    category: 'laptop_computer',
    imageUrl: MEDIA_ASSETS.serviceImages.monitor,
    alt: 'Clean desktop computer and monitor workstation setup',
    active: true,
    displayOrder: 2,
  },
  {
    id: 'work-3',
    title: 'Laptop Repairing',
    description: 'Laptop motherboard servicing and hardware diagnostics',
    category: 'laptop_computer',
    imageUrl: MEDIA_ASSETS.serviceImages.laptopRepairing,
    alt: 'Laptop motherboard servicing and hardware diagnostics',
    active: true,
    displayOrder: 3,
  },
  {
    id: 'work-4',
    title: 'Printer Printing',
    description: 'Multifunction office printer and printing services',
    category: 'printer',
    imageUrl: MEDIA_ASSETS.serviceImages.xeroxPrinter,
    alt: 'Multifunction office printer and printing services',
    active: true,
    displayOrder: 4,
  },
  {
    id: 'work-5',
    title: 'Xerox Machine',
    description:
      'Prith Infotech shopfront offering Xerox, Print Out, Lamination, and CCTV services',
    category: 'shop',
    imageUrl: MEDIA_ASSETS.shopPhotoSrc,
    alt: 'Prith Infotech shopfront offering Xerox, Print Out, Lamination, and CCTV services',
    active: true,
    displayOrder: 5,
  },
];

export const FAQ_CATEGORY_LABELS: Record<FaqCategoryId, string> = {
  'cctv-installation': 'CCTV Installation Questions',
  'cctv-repairing': 'CCTV Repairing Questions',
  'laptop-computer': 'Laptop & Computer Repairing Questions',
  'printer-xerox': 'Printer & Printing Questions',
  general: 'General Questions',
};

export const INITIAL_FAQS_DATA: Omit<FaqDoc, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'q1',
    categoryId: 'cctv-installation',
    categoryHeading: 'CCTV Installation Questions',
    question: 'Do you provide CCTV camera installation?',
    answer:
      'Yes, Prith Infotech provides CCTV camera installation services for homes, shops, offices and businesses.',
    active: true,
    displayOrder: 1,
  },
  {
    id: 'q2',
    categoryId: 'cctv-installation',
    categoryHeading: 'CCTV Installation Questions',
    question: 'Can you install CCTV cameras at my shop?',
    answer:
      "Yes, you can contact us to discuss your shop's CCTV installation requirements.",
    active: true,
    displayOrder: 2,
  },
  {
    id: 'q3',
    categoryId: 'cctv-installation',
    categoryHeading: 'CCTV Installation Questions',
    question: 'Do you help with DVR and NVR setup?',
    answer:
      'Yes, we provide DVR and NVR installation and configuration assistance.',
    active: true,
    displayOrder: 3,
  },
  {
    id: 'q4',
    categoryId: 'cctv-installation',
    categoryHeading: 'CCTV Installation Questions',
    question: 'Can I view CCTV cameras on my mobile phone?',
    answer:
      'Mobile viewing setup assistance is available depending on your CCTV equipment and compatibility.',
    active: true,
    displayOrder: 4,
  },
  {
    id: 'q5',
    categoryId: 'cctv-repairing',
    categoryHeading: 'CCTV Repairing Questions',
    question: 'Do you repair CCTV cameras?',
    answer: 'Yes, we provide CCTV camera troubleshooting and repairing services.',
    active: true,
    displayOrder: 5,
  },
  {
    id: 'q6',
    categoryId: 'cctv-repairing',
    categoryHeading: 'CCTV Repairing Questions',
    question: 'What if my CCTV camera is not working?',
    answer:
      'You can contact Prith Infotech to discuss the issue and request technical assistance.',
    active: true,
    displayOrder: 6,
  },
  {
    id: 'q7',
    categoryId: 'cctv-repairing',
    categoryHeading: 'CCTV Repairing Questions',
    question: 'Do you repair DVR and NVR systems?',
    answer:
      'We provide troubleshooting and technical support for DVR and NVR-related issues.',
    active: true,
    displayOrder: 7,
  },
  {
    id: 'q8',
    categoryId: 'laptop-computer',
    categoryHeading: 'Laptop & Computer Repairing Questions',
    question: 'Do you provide laptop repairing services?',
    answer:
      'Yes, we provide laptop servicing, troubleshooting and repairing assistance.',
    active: true,
    displayOrder: 8,
  },
  {
    id: 'q9',
    categoryId: 'laptop-computer',
    categoryHeading: 'Laptop & Computer Repairing Questions',
    question: 'Do you repair desktop computers?',
    answer:
      'Yes, we provide desktop computer and hardware troubleshooting services.',
    active: true,
    displayOrder: 9,
  },
  {
    id: 'q10',
    categoryId: 'laptop-computer',
    categoryHeading: 'Laptop & Computer Repairing Questions',
    question: 'Do you repair CPU and monitor problems?',
    answer:
      'Yes, we provide CPU and monitor troubleshooting and repair services.',
    active: true,
    displayOrder: 10,
  },
  {
    id: 'q11',
    categoryId: 'laptop-computer',
    categoryHeading: 'Laptop & Computer Repairing Questions',
    question: 'Do you repair laptop keyboard issues?',
    answer: 'Yes, we provide assistance with laptop keyboard-related problems.',
    active: true,
    displayOrder: 11,
  },
  {
    id: 'q12',
    categoryId: 'printer-xerox',
    categoryHeading: 'Printer & Printing Questions',
    question: 'Do you provide printer repairing?',
    answer: 'Yes, we provide printer troubleshooting and repair support.',
    active: true,
    displayOrder: 12,
  },
  {
    id: 'q13',
    categoryId: 'printer-xerox',
    categoryHeading: 'Printer & Printing Questions',
    question: 'Do you provide Xerox and photocopy services?',
    answer: 'Yes, Prith Infotech provides Xerox and photocopy services.',
    active: true,
    displayOrder: 13,
  },
  {
    id: 'q14',
    categoryId: 'printer-xerox',
    categoryHeading: 'Printer & Printing Questions',
    question: 'Do you provide document printing?',
    answer: 'Yes, we provide document printing services.',
    active: true,
    displayOrder: 14,
  },
  {
    id: 'q15',
    categoryId: 'general',
    categoryHeading: 'General Questions',
    question: 'How can I request a service?',
    answer: 'You can visit the Contact page and submit your service inquiry.',
    active: true,
    displayOrder: 15,
  },
  {
    id: 'q16',
    categoryId: 'general',
    categoryHeading: 'General Questions',
    question: 'How can I get technical support?',
    answer: 'Visit our Get Support page to submit your technical support request.',
    active: true,
    displayOrder: 16,
  },
  {
    id: 'q17',
    categoryId: 'general',
    categoryHeading: 'General Questions',
    question: 'How can I ask about service charges?',
    answer:
      'Contact Prith Infotech with your service requirements to ask about applicable charges.',
    active: true,
    displayOrder: 17,
  },
];
