/**
 * Centralized Media Asset Registry for Prith Infotech.
 */
export const MEDIA_ASSETS = {
  // Header & Footer Brand Logo (upload official logo file and set path here)
  brandLogoSrc: '/assets/aistudio/12605188-aa97-4e86-ab67-8d50f6cb7c61_cdacf501.png' as string | null,

  // Section 1: Hero Technology Image Composition (CCTV, Desktop, Monitor, Laptop, Printer)
  heroTechCompositeSrc: '/src/assets/images/hero_it_equipment_composite_1796646116393.jpg',

  // Section 3: Actual Prith Infotech Shop Photograph + Laptop Visual
  shopPhotoSrc: '/assets/aistudio/hk_1c27d5ef.jpeg',
  aboutLaptopSrc: '/src/assets/images/service_laptop_repair_1796642847020.jpg',

  // Section 2: Service Images
  serviceImages: {
    cctvInstallation: '/src/assets/images/service_cctv_installation_1796642846220.jpg',
    cctvRepairing: '/src/assets/images/service_cctv_repair_1796642847064.jpg',
    cpu: '/src/assets/images/service_cpu_desktop_1796646116468.jpg',
    monitor: '/src/assets/images/service_monitor_display_1796646117023.jpg',
    keyboard: '/src/assets/images/service_keyboard_peripheral_1796646116757.jpg',
    laptopRepairing: '/src/assets/images/service_laptop_repair_1796642847020.jpg',
    desktopComputer: '/src/assets/images/hero_it_equipment_composite_1796646116393.jpg',
    xeroxPrinter: '/src/assets/images/service_xerox_printer_1796646116918.jpg',
  },

  // Section 5: 5-Card Work Gallery Items
  workGallery: [
    {
      id: 'work-1',
      title: 'CCTV Camera Installation',
      src: '/src/assets/images/service_cctv_installation_1796642846220.jpg',
      alt: 'HD CCTV dome and bullet camera installation',
    },
    {
      id: 'work-2',
      title: 'Computer Setup',
      src: '/src/assets/images/service_monitor_display_1796646117023.jpg',
      alt: 'Clean desktop computer and monitor workstation setup',
    },
    {
      id: 'work-3',
      title: 'Laptop Repairing',
      src: '/src/assets/images/service_laptop_repair_1796642847020.jpg',
      alt: 'Laptop motherboard servicing and hardware diagnostics',
    },
    {
      id: 'work-4',
      title: 'Printer Printing',
      src: '/src/assets/images/service_xerox_printer_1796646116918.jpg',
      alt: 'Multifunction office printer and printing services',
    },
    {
      id: 'work-5',
      title: 'Xerox Machine',
      src: '/assets/aistudio/hk_1c27d5ef.jpeg',
      alt: 'Prith Infotech shopfront offering Xerox, Print Out, Lamination, and CCTV services',
    },
  ],
} as const;
