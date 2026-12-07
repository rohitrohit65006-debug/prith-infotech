import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Expand,
  Headphones,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ThumbsUp,
  User,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { PageMeta } from '../components/common/PageMeta';
import { ServiceMedia } from '../components/common/MediaSlot';
import { useSiteData } from '../context/SiteDataContext';
import { MEDIA_ASSETS } from '../config/media';
import { SITE_CONFIG } from '../config/siteConfig';
import { CUSTOMER_REVIEWS } from '../data/reviews';
import { extractReadableError } from '../lib/firestoreErrors';

interface HomeServiceCardItem {
  id: string;
  title: string;
  image?: string;
  isPrimary?: boolean;
}

const HOME_SERVICES: HomeServiceCardItem[] = [
  {
    id: 'cctv-installation-repair',
    title: 'CCTV Installation & Repairing',
    image: MEDIA_ASSETS.serviceImages.cctvInstallation,
    isPrimary: true,
  },
  {
    id: 'cpu-repairing',
    title: 'CPU Repairing',
    image: MEDIA_ASSETS.serviceImages.cpu,
  },
  {
    id: 'monitor-repairing',
    title: 'Monitor Repairing',
    image: MEDIA_ASSETS.serviceImages.monitor,
  },
  {
    id: 'keyboard-repairing',
    title: 'Keyboard Repairing',
    image: MEDIA_ASSETS.serviceImages.keyboard,
  },
  {
    id: 'laptop-repairing',
    title: 'Laptop Repairing',
    image: MEDIA_ASSETS.serviceImages.laptopRepairing,
    isPrimary: true,
  },
  {
    id: 'computer-solutions',
    title: 'Computer Solutions',
    image: MEDIA_ASSETS.serviceImages.desktopComputer,
  },
  {
    id: 'xerox-printing',
    title: 'Xerox & Printing',
    image: MEDIA_ASSETS.serviceImages.xeroxPrinter,
  },
  {
    id: 'it-support',
    title: 'IT Support',
  },
];

const ABOUT_FEATURES = [
  'Skilled Technical Support',
  'Quick Service & Support',
  'Affordable Solutions',
  'Customer Satisfaction',
] as const;

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Expert Technical Support',
    icon: ShieldCheck,
  },
  {
    title: 'Reliable & Affordable Service',
    icon: Award,
  },
  {
    title: 'Fast Service',
    icon: Zap,
  },
  {
    title: 'Customer Satisfaction',
    icon: ThumbsUp,
  },
  {
    title: 'Trusted Local Service Provider',
    icon: Headphones,
  },
] as const;

export function HomePage() {
  // Lightbox state for Section 5: Our Work Gallery
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Contact Inquiry form state for Section 7
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [inquiryRef, setInquiryRef] = useState<string | null>(null);

  // WhatsApp pending-config state (shown only when clicked before number is set)
  const [showWhatsappNotice, setShowWhatsappNotice] = useState(false);

  const {
    business,
    seo,
    galleryItems,
    whatsappUrl,
    submitEnquiry,
  } = useSiteData();

  const phoneReady = business.phone.trim().length > 0;
  const whatsappReady = Boolean(whatsappUrl);
  const contactReady = Boolean(
    business.phone.trim() ||
      business.email.trim() ||
      business.address.trim() ||
      business.openingHours.trim(),
  );

  const activeGalleryItem =
    lightboxIndex !== null ? galleryItems[lightboxIndex] : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % galleryItems.length,
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + galleryItems.length) % galleryItems.length,
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, galleryItems.length]);

  const handleInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = inquiryName.trim();
    const cleanedPhone = inquiryPhone.replace(/[\s\-()]/g, '');
    const trimmedMessage = inquiryMessage.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^(?:\+?91|0)?[6-9]\d{9}$/.test(cleanedPhone)) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (trimmedMessage.length < 5) {
      setFormError('Please describe the service or query.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);
    try {
      const res = await submitEnquiry({
        fullName: trimmedName,
        phoneNumber: inquiryPhone.trim(),
        emailAddress: '',
        selectedService: 'General Enquiry',
        message: trimmedMessage,
        sourcePage: 'home',
      });
      setInquiryRef(res.referenceId);
    } catch (error) {
      setFormError(
        extractReadableError(error, 'Could not submit inquiry. Please try again.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title={seo.homeTitle}
        description={seo.homeDescription}
      />

      {/* SECTION 1 – HERO BANNER */}
      <section className="bg-navy-hero text-white border-b border-white/10 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT SIDE */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2.5">
                <span className="h-2 w-6 rounded-full bg-[#F20D20]" aria-hidden="true" />
                <span className="font-display text-sm sm:text-base font-bold tracking-wide text-white">
                  {SITE_CONFIG.displayName}
                </span>
                <span className="text-blue-300/60" aria-hidden="true">&middot;</span>
                <span className="text-xs sm:text-sm font-semibold text-[#3B99FF]">
                  {SITE_CONFIG.tagline}
                </span>
              </div>

              <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
                Your Complete IT Solution Partner
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-blue-100/85 max-w-xl">
                CCTV Installation &amp; Repairing, Computer &amp; Laptop Repair,
                Printer, Xerox, and All Type of IT Services Under One Roof.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Our Services</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                {phoneReady ? (
                  <a
                    href={`tel:${business.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/80 bg-transparent px-7 py-2.5 text-sm font-semibold text-white hover:bg-white hover:text-[#061A3A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call Now</span>
                  </a>
                ) : (
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/80 bg-transparent px-7 py-2.5 text-sm font-semibold text-white hover:bg-white hover:text-[#061A3A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call Now</span>
                  </Link>
                )}
              </div>
            </div>

            {/* RIGHT SIDE: Exchanged Prith Infotech Shop Tour Video */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-[#087BFF]/45 bg-[#041229] blue-glow-frame">
                <video
                  src="/assets/aistudio/WhatsApp_Video_2026-12-07_at_4.44.53_PM_cdcdd581.mp4"
                  poster="/assets/aistudio/po_5882148d.jpeg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  aria-label="Prith Infotech – Sale and Service shop tour video"
                  className="w-full h-[420px] sm:h-[500px] object-contain bg-[#041229]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#087BFF]/30 rounded-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 – OUR SERVICES */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Our Services
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Professional Services for Your Business &amp; Home
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOME_SERVICES.map((service) => (
              <Link
                key={service.id}
                to="/services"
                className={`group rounded-2xl bg-white overflow-hidden flex flex-col transition-all duration-200 ${
                  service.isPrimary
                    ? 'primary-service-card'
                    : 'service-card'
                }`}
              >
                {service.image ? (
                  <ServiceMedia
                    src={service.image}
                    alt={service.title}
                    aspectClass="aspect-[4/3]"
                  />
                ) : (
                  <div className="aspect-[4/3] bg-[#F4F8FF] border-b border-[#DCE7F8] flex flex-col items-center justify-center p-6">
                    <div className="h-20 w-20 rounded-2xl bg-[#061A3A] text-white flex items-center justify-center shadow-md ring-4 ring-[#087BFF]/20 group-hover:scale-105 transition-transform duration-200">
                      <ShieldCheck className="h-10 w-10 text-[#3B99FF]" aria-hidden="true" />
                    </div>
                  </div>
                )}

                <div className="p-5 flex items-center justify-between gap-3 flex-1">
                  <div>
                    {service.isPrimary && (
                      <p className="text-xs font-semibold text-[#087BFF] mb-1">
                        Core Service
                      </p>
                    )}
                    <h3 className="font-display text-base font-bold text-[#061A3A] group-hover:text-[#087BFF] transition-colors">
                      {service.title}
                    </h3>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 text-[#087BFF] shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3 – ABOUT PRITH INFOTECH */}
      <section className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT SIDE: Actual Uploaded Prith Infotech Shop Photograph */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#DCE7F8] bg-white shadow-lg">
                <img
                  src={MEDIA_ASSETS.shopPhotoSrc}
                  alt="Prith Infotech actual shop storefront showing Sales and Service signboard, CCTV cameras, and Xerox services"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover aspect-[3/4]"
                />
              </div>
            </div>

            {/* RIGHT SIDE: Heading, Description, Feature Points, Laptop with Blue Glow, Know More */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
                  About Prith Infotech
                </h2>
                <p className="mt-4 text-base text-slate-600 leading-relaxed">
                  Prith Infotech is your trusted destination for CCTV
                  installation, CCTV repairing, laptop servicing, computer
                  repairing and complete IT solutions. We provide practical
                  technology services for homes and businesses.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {ABOUT_FEATURES.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2.5 rounded-xl bg-white border border-[#DCE7F8] px-4 py-3"
                  >
                    <CheckCircle2
                      className="h-5 w-5 text-[#087BFF] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-[#061A3A]">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center pt-2">
                <div className="sm:col-span-7 rounded-xl overflow-hidden border border-[#087BFF]/40 bg-[#061A3A] blue-glow-frame">
                  <ServiceMedia
                    src={MEDIA_ASSETS.aboutLaptopSrc}
                    alt="Laptop repairing and servicing with diagnostic tools at Prith Infotech"
                    aspectClass="aspect-[16/9]"
                  />
                </div>

                <div className="sm:col-span-5 flex sm:justify-end">
                  <Link
                    to="/about"
                    className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap shrink-0"
                  >
                    <span>Know More</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 – WHY CHOOSE PRITH INFOTECH */}
      <section className="bg-navy-glow text-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Why Choose Prith Infotech?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-white/15">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="px-5 py-6 lg:py-4 flex flex-col items-center text-center"
                >
                  <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[#087BFF]/45 bg-[#087BFF]/15 text-white shadow-[0_0_24px_-6px_rgba(8,123,255,0.45)]">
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

      {/* SECTION 5 – OUR WORK GALLERY */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Our Work Gallery
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Some Glimpses of Our Work
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {galleryItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative rounded-xl overflow-hidden border border-[#DCE7F8] bg-[#F4F8FF] shadow-xs hover:border-[#087BFF] hover:shadow-md transition-all duration-200 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087BFF]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#061A3A]/5">
                  <img
                    src={item.imageUrl}
                    alt={item.alt || item.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#061A3A]/75 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Expand className="h-4 w-4" />
                  </span>
                </div>
                <div className="px-3.5 py-3 bg-white border-t border-[#DCE7F8]">
                  <p className="text-xs font-semibold text-[#061A3A] truncate">
                    {item.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 – CUSTOMER REVIEWS */}
      <section className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              What Our Customers Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CUSTOMER_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl bg-white border border-[#DCE7F8] p-6 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3.5 mb-4">
                    <div className="h-12 w-12 rounded-full bg-[#F4F8FF] border border-[#DCE7F8] flex items-center justify-center text-[#087BFF] shrink-0">
                      <User className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#061A3A]">
                        {review.customerName || review.slotLabel}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {review.serviceUsed}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {review.reviewText ||
                      'Editable testimonial placeholder — genuine customer feedback will appear here once provided.'}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7 – CONTACT US */}
      <section className="bg-navy-hero text-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* LEFT: Heading, Subtitle, Conditional Contact Info */}
            <div className="lg:col-span-4 rounded-2xl border border-white/15 bg-[#0C2854]/60 p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Contact Us
                </h2>
                <p className="mt-2 text-sm sm:text-base text-blue-100/80">
                  Get in Touch for Any Service or Query
                </p>

                {contactReady && (
                  <ul className="mt-6 space-y-3.5 pt-5 border-t border-white/10 text-sm text-blue-100/90">
                    {business.address && (
                      <li className="flex items-start gap-2.5">
                        <MapPin className="h-4 w-4 text-[#3B99FF] mt-0.5 shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="break-words">{business.address}</p>
                          {business.landmark && (
                            <p className="mt-0.5 text-xs text-blue-200/75">
                              Landmark: {business.landmark}
                            </p>
                          )}
                        </div>
                      </li>
                    )}
                    {business.phone && (
                      <li className="flex items-start gap-2.5">
                        <Phone className="h-4 w-4 text-[#3B99FF] mt-0.5 shrink-0" aria-hidden="true" />
                        <a
                          href={`tel:${business.phone.replace(/\s+/g, '')}`}
                          className="hover:text-white transition-colors tabular-nums"
                        >
                          {business.phone}
                        </a>
                      </li>
                    )}
                    {business.email && (
                      <li className="flex items-start gap-2.5">
                        <Mail className="h-4 w-4 text-[#3B99FF] mt-0.5 shrink-0" aria-hidden="true" />
                        <a
                          href={`mailto:${business.email}`}
                          className="hover:text-white transition-colors break-words"
                        >
                          {business.email}
                        </a>
                      </li>
                    )}
                    {business.openingHours && (
                      <li className="flex items-start gap-2.5">
                        <Clock className="h-4 w-4 text-[#3B99FF] mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{business.openingHours}</span>
                      </li>
                    )}
                  </ul>
                )}
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/contact#find-our-shop"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#087BFF] hover:bg-[#0669DB] px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>View Location</span>
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B99FF] hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>Open Contact Page</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* CENTER: Inquiry Form */}
            <div className="lg:col-span-5 rounded-2xl bg-white text-[#061A3A] p-6 sm:p-7 shadow-lg">
              {inquiryRef ? (
                <div className="h-full flex flex-col justify-center rounded-xl bg-[#F4F8FF] border border-[#087BFF]/30 p-6 space-y-3">
                  <div className="flex items-center gap-2.5 font-display text-lg font-bold text-[#061A3A]">
                    <CheckCircle2 className="h-5 w-5 text-[#087BFF]" aria-hidden="true" />
                    <span>Inquiry Submitted</span>
                  </div>
                  <p className="text-xs font-semibold text-[#087BFF] tabular-nums">
                    Reference: {inquiryRef}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Thank you, {inquiryName}. Your inquiry has been received by
                    our team and saved to our system.
                  </p>
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setInquiryRef(null);
                        setInquiryName('');
                        setInquiryPhone('');
                        setInquiryMessage('');
                      }}
                      className="text-sm font-semibold text-[#087BFF] hover:underline cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="home-inquiry-name"
                      className="block text-xs font-semibold text-[#061A3A] mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="home-inquiry-name"
                      type="text"
                      required
                      value={inquiryName}
                      onChange={(e) => {
                        setInquiryName(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="Enter your name"
                      className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="home-inquiry-phone"
                      className="block text-xs font-semibold text-[#061A3A] mb-1"
                    >
                      Your Phone
                    </label>
                    <input
                      id="home-inquiry-phone"
                      type="tel"
                      required
                      value={inquiryPhone}
                      onChange={(e) => {
                        setInquiryPhone(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="Enter your phone number"
                      className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="home-inquiry-message"
                      className="block text-xs font-semibold text-[#061A3A] mb-1"
                    >
                      Your Message
                    </label>
                    <textarea
                      id="home-inquiry-message"
                      rows={3}
                      required
                      value={inquiryMessage}
                      onChange={(e) => {
                        setInquiryMessage(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="Tell us about your CCTV, laptop, or IT service need"
                      className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-medium text-[#F20D20]">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white btn-red-gradient disabled:opacity-70 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Send Message</span>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* RIGHT: WhatsApp Support Promotional Section */}
            <div className="lg:col-span-3 rounded-2xl border border-white/15 bg-[#0C2854]/60 p-6 sm:p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#128C4A] text-white shadow-md">
                  <MessageCircle className="h-6 w-6" aria-hidden="true" />
                </div>

                <h3 className="font-display text-lg font-bold text-white leading-snug">
                  Chat on WhatsApp for Instant Support
                </h3>
              </div>

              <div className="space-y-3">
                {whatsappReady && whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#128C4A] hover:bg-[#0F763E] px-5 py-3 text-sm font-semibold text-white transition-colors shadow-sm"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Click Here</span>
                  </a>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowWhatsappNotice((prev) => !prev)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#128C4A] hover:bg-[#0F763E] px-5 py-3 text-sm font-semibold text-white transition-colors shadow-sm cursor-pointer"
                      aria-expanded={showWhatsappNotice}
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Click Here</span>
                    </button>

                    {showWhatsappNotice && (
                      <div className="rounded-lg bg-[#041229]/90 border border-[#087BFF]/35 p-3 text-xs text-blue-100/85 leading-relaxed">
                        <p>
                          WhatsApp number will be linked once added to our
                          configuration.
                        </p>
                        <Link
                          to="/support"
                          className="mt-1.5 inline-flex items-center gap-1 font-semibold text-[#3B99FF] hover:text-white"
                        >
                          <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Use Get Support form instead</span>
                        </Link>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal for Section 5: Our Work Gallery */}
      {activeGalleryItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeGalleryItem.title}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-[#041229]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl bg-[#061A3A] border border-[#087BFF]/40 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 text-white">
              <p className="font-display text-sm sm:text-base font-bold">
                {activeGalleryItem.title}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close gallery preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative bg-[#041229] flex items-center justify-center max-h-[75vh]">
              <img
                src={activeGalleryItem.imageUrl}
                alt={activeGalleryItem.alt || activeGalleryItem.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain"
              />

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + galleryItems.length) %
                      galleryItems.length,
                  )
                }
                aria-label="Previous image"
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#061A3A]/80 border border-white/20 text-white hover:bg-[#087BFF] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % galleryItems.length)
                }
                aria-label="Next image"
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#061A3A]/80 border border-white/20 text-white hover:bg-[#087BFF] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
