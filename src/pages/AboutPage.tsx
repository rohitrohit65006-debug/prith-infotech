import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Camera,
  ChevronRight,
  Copy,
  Cpu,
  Expand,
  FileText,
  HardDrive,
  Keyboard,
  Laptop,
  Monitor,
  Package,
  Printer,
  ShieldCheck,
  ThumbsUp,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { PageMeta } from '../components/common/PageMeta';
import { ServiceMedia } from '../components/common/MediaSlot';
import { useSiteData } from '../context/SiteDataContext';
import { MEDIA_ASSETS } from '../config/media';
import { SITE_CONFIG } from '../config/siteConfig';

const MAIN_SPECIALIZATIONS = [
  {
    id: 'cctv-installation',
    title: 'CCTV Camera Installation',
    description:
      'Professional CCTV camera installation and setup solutions for homes, shops and businesses.',
    image: MEDIA_ASSETS.serviceImages.cctvInstallation,
    imageAlt: 'HD CCTV cameras professionally mounted on a building exterior',
    icon: Camera,
  },
  {
    id: 'cctv-repairing',
    title: 'CCTV Camera Repairing',
    description:
      'Troubleshooting and repair support for CCTV cameras, DVR, NVR and related equipment.',
    image: MEDIA_ASSETS.serviceImages.cctvRepairing,
    imageAlt: 'Technician testing CCTV surveillance electronics and NVR unit',
    icon: Wrench,
  },
  {
    id: 'laptop-repairing',
    title: 'Laptop Repairing & Servicing',
    description:
      'Laptop servicing, hardware troubleshooting and repair solutions.',
    image: MEDIA_ASSETS.serviceImages.laptopRepairing,
    imageAlt: 'Open laptop undergoing hardware servicing and diagnostics',
    icon: Laptop,
  },
] as const;

const OTHER_ABOUT_SERVICES = [
  {
    title: 'Computer Repairing',
    image: MEDIA_ASSETS.serviceImages.desktopComputer,
    icon: HardDrive,
  },
  {
    title: 'CPU Repairing',
    image: MEDIA_ASSETS.serviceImages.cpu,
    icon: Cpu,
  },
  {
    title: 'Monitor Repairing',
    image: MEDIA_ASSETS.serviceImages.monitor,
    icon: Monitor,
  },
  {
    title: 'Keyboard Repairing',
    image: MEDIA_ASSETS.serviceImages.keyboard,
    icon: Keyboard,
  },
  {
    title: 'Printer Repairing',
    image: MEDIA_ASSETS.serviceImages.xeroxPrinter,
    icon: Printer,
  },
  {
    title: 'Xerox & Photocopy',
    image: MEDIA_ASSETS.serviceImages.xeroxPrinter,
    icon: Copy,
  },
  {
    title: 'Printing Services',
    icon: FileText,
  },
  {
    title: 'Computer Accessories',
    icon: Package,
  },
] as const;

const WHY_CHOOSE_ABOUT = [
  { title: 'Expert Technical Support', icon: ShieldCheck },
  { title: 'Reliable & Affordable Service', icon: Award },
  { title: 'Fast Service', icon: Zap },
  { title: 'Customer Satisfaction', icon: ThumbsUp },
  { title: 'Complete IT Solutions', icon: Wrench },
] as const;

const SHOP_GALLERY_PHOTOS = [
  {
    id: 'shop-front',
    src: MEDIA_ASSETS.shopPhotoSrc,
    title: 'Prith Infotech Storefront — Sales and Service',
    alt: 'Actual Prith Infotech shop photograph showing Sales and Service signboard, CCTV cameras, and Xerox signage',
  },
] as const;

export function AboutPage() {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const { seo } = useSiteData();

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen]);

  return (
    <>
      <PageMeta
        title={seo.aboutTitle}
        description={seo.aboutDescription}
      />

      {/* SECTION 1 – ABOUT HERO BANNER */}
      <section className="bg-navy-hero text-white border-b border-white/10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 text-xs font-medium text-blue-200/80 mb-5"
              >
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
                <ChevronRight className="h-3.5 w-3.5 text-blue-300/60" aria-hidden="true" />
                <span className="text-white">About Us</span>
              </nav>

              <p className="text-sm sm:text-base font-semibold text-[#3B99FF] mb-2">
                Your Trusted Technology Partner
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
                About {SITE_CONFIG.displayName}
              </h1>

              <p className="mt-4 text-base sm:text-lg leading-relaxed text-blue-100/85 max-w-xl">
                Complete CCTV, Laptop, Computer and IT Service Solutions.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#087BFF]/40 bg-[#041229]/80 p-4 blue-glow-frame">
                <div className="col-span-2 rounded-xl overflow-hidden border border-white/10">
                  <ServiceMedia
                    src={MEDIA_ASSETS.heroTechCompositeSrc}
                    alt="CCTV camera, desktop computer, laptop, and printer equipment"
                    aspectClass="aspect-[16/9]"
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <ServiceMedia
                    src={MEDIA_ASSETS.serviceImages.cctvInstallation}
                    alt="CCTV surveillance camera installation"
                    aspectClass="aspect-[4/3]"
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <ServiceMedia
                    src={MEDIA_ASSETS.serviceImages.laptopRepairing}
                    alt="Laptop and computer servicing"
                    aspectClass="aspect-[4/3]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 – ABOUT OUR BUSINESS */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT SIDE: Original Uploaded Prith Infotech Shop Photograph */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#DCE7F8] bg-[#F4F8FF] shadow-lg">
                <img
                  src={MEDIA_ASSETS.shopPhotoSrc}
                  alt="Prith Infotech actual shop photograph showing signboard and storefront"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover aspect-[3/4]"
                />
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <p className="text-sm font-semibold text-[#087BFF] mb-2">
                  {SITE_CONFIG.businessName} &middot; {SITE_CONFIG.tagline}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
                  Welcome to {SITE_CONFIG.displayName}
                </h2>
              </div>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                Prith Infotech provides a range of computer, laptop, CCTV and
                printing services. We specialize in CCTV camera installation,
                CCTV camera repairing and laptop servicing. We also provide
                computer repairing, printer services, Xerox and other IT-related
                solutions.
              </p>

              <div className="pt-2">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap shrink-0"
                >
                  <span>Contact Us</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 – OUR MAIN SPECIALIZATIONS */}
      <section className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold text-[#087BFF] mb-2">
              Core Expertise
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Our Main Specializations
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {MAIN_SPECIALIZATIONS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.id}
                  className="group primary-service-card rounded-2xl overflow-hidden flex flex-col"
                >
                  <ServiceMedia
                    src={item.image}
                    alt={item.imageAlt}
                    aspectClass="aspect-[4/3]"
                  />

                  <div className="p-6 flex flex-1 flex-col">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#087BFF] shrink-0">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-xl font-bold text-[#061A3A]">
                        {item.title}
                      </h3>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed flex-1">
                      {item.description}
                    </p>

                    <div className="mt-6 pt-4 border-t border-[#DCE7F8]">
                      <Link
                        to="/services"
                        className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap"
                      >
                        <span>Learn More</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4 – OUR OTHER SERVICES */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Complete IT Services Under One Roof
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OTHER_ABOUT_SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <Link
                  key={service.title}
                  to="/services"
                  className="group service-card rounded-2xl overflow-hidden flex flex-col"
                >
                  {'image' in service && service.image ? (
                    <ServiceMedia
                      src={service.image}
                      alt={service.title}
                      aspectClass="aspect-[4/3]"
                    />
                  ) : (
                    <div className="aspect-[4/3] bg-[#F4F8FF] border-b border-[#DCE7F8] flex items-center justify-center p-6">
                      <div className="h-16 w-16 rounded-2xl bg-[#061A3A] text-white flex items-center justify-center shadow-sm ring-4 ring-[#087BFF]/15 group-hover:scale-105 transition-transform">
                        <Icon className="h-8 w-8 text-[#3B99FF]" aria-hidden="true" />
                      </div>
                    </div>
                  )}

                  <div className="p-4 flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-[#061A3A] group-hover:text-[#087BFF] transition-colors">
                      {service.title}
                    </h3>
                    <ArrowRight
                      className="h-4 w-4 text-[#087BFF] shrink-0 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5 – WHY CHOOSE PRITH INFOTECH */}
      <section className="bg-navy-glow text-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Why Choose {SITE_CONFIG.displayName}?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-white/15">
            {WHY_CHOOSE_ABOUT.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="px-5 py-6 lg:py-4 flex flex-col items-center text-center"
                >
                  <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#087BFF]/50 bg-[#087BFF]/15 text-white shadow-[0_0_24px_-6px_rgba(8,123,255,0.45)]">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-white leading-snug">
                    {item.title}
                  </h3>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6 – OUR SHOP GALLERY */}
      <section className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-sm font-semibold text-[#087BFF] mb-2">
              Real Storefront
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Inside {SITE_CONFIG.displayName}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
            {SHOP_GALLERY_PHOTOS.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="group w-full max-w-md rounded-2xl overflow-hidden border border-[#DCE7F8] bg-white shadow-sm hover:border-[#087BFF] hover:shadow-lg transition-all duration-200 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BFF] md:col-span-2 lg:col-span-3"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[#061A3A]/5">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#061A3A]/80 text-white opacity-90 group-hover:bg-[#087BFF] transition-colors"
                  >
                    <Expand className="h-4 w-4" />
                  </span>
                </div>
                <div className="px-5 py-4 border-t border-[#DCE7F8]">
                  <p className="font-display text-sm font-bold text-[#061A3A]">
                    {photo.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7 – CALL TO ACTION */}
      <section className="bg-navy-hero text-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Need Help With CCTV, Laptop or Computer Services?
          </h2>
          <p className="mt-4 text-base sm:text-lg text-blue-100/85 max-w-2xl mx-auto">
            Get in touch with {SITE_CONFIG.displayName} for your technical
            service requirements.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/services"
              className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap shrink-0"
            >
              <span>Explore Our Services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-full border-2 border-white/80 bg-transparent px-7 py-2.5 text-sm font-semibold text-white hover:bg-white hover:text-[#061A3A] transition-colors whitespace-nowrap shrink-0"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Lightbox Modal for Section 6: Inside Prith Infotech */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={SHOP_GALLERY_PHOTOS[0].title}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-[#041229]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl rounded-2xl bg-[#061A3A] border border-[#087BFF]/45 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <p className="font-display text-sm sm:text-base font-bold">
                {SHOP_GALLERY_PHOTOS[0].title}
              </p>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close shop gallery preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-[#041229] flex items-center justify-center max-h-[80vh]">
              <img
                src={SHOP_GALLERY_PHOTOS[0].src}
                alt={SHOP_GALLERY_PHOTOS[0].alt}
                referrerPolicy="no-referrer"
                className="max-h-[80vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
