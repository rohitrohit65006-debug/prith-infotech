import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Headphones,
  Laptop,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Printer,
  Wrench,
} from 'lucide-react';
import { PageMeta } from '../components/common/PageMeta';
import { MEDIA_ASSETS } from '../config/media';
import { SITE_CONFIG } from '../config/siteConfig';
import { isSafePublicUrl, useSiteData } from '../context/SiteDataContext';
import { extractReadableError } from '../lib/firestoreErrors';

const FALLBACK_ENQUIRY_SERVICE_OPTIONS = [
  'CCTV Camera Installation',
  'CCTV Camera Repairing',
  'Laptop Repairing',
  'Computer / Desktop Repairing',
  'CPU Repairing',
  'Monitor Repairing',
  'Keyboard Repairing',
  'Printer Repairing',
  'Xerox / Photocopy',
  'Document Printing',
  'Computer Accessories',
  'Other IT Support',
] as const;

function resolveServiceOption(param: string | null, options: string[]): string {
  if (!param) return '';
  const lower = param.trim().toLowerCase();

  const exact = options.find((opt) => opt.toLowerCase() === lower);
  if (exact) return exact;

  if (lower.includes('laptop')) return 'Laptop Repairing';
  if (lower.includes('cctv') && lower.includes('repair')) {
    return 'CCTV Camera Repairing';
  }
  if (lower.includes('cctv')) return 'CCTV Camera Installation';
  if (lower.includes('cpu')) return 'CPU Repairing';
  if (lower.includes('monitor')) return 'Monitor Repairing';
  if (lower.includes('keyboard')) return 'Keyboard Repairing';
  if (lower.includes('printer')) return 'Printer Repairing';
  if (lower.includes('xerox') || lower.includes('photocopy')) {
    return 'Xerox / Photocopy';
  }
  if (lower.includes('printing')) return 'Document Printing';
  if (lower.includes('computer') || lower.includes('desktop')) {
    return 'Computer / Desktop Repairing';
  }
  if (lower.includes('accessories')) return 'Computer Accessories';

  return 'Other IT Support';
}

interface EnquiryPayload {
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  selectedService: string;
  message: string;
}

interface FormErrors {
  fullName?: string;
  phoneNumber?: string;
  emailAddress?: string;
  selectedService?: string;
  message?: string;
}

const WHY_CONTACT_ITEMS = [
  {
    title: 'CCTV Camera Installation',
    description:
      'Enquire about indoor and outdoor camera planning, DVR/NVR setup, wiring, and mobile viewing.',
    icon: Camera,
  },
  {
    title: 'CCTV Camera Troubleshooting & Repairing',
    description:
      'Get assistance with camera signal loss, power supply faults, cabling checks, and DVR/NVR issues.',
    icon: Wrench,
  },
  {
    title: 'Laptop & Computer Servicing',
    description:
      'Discuss laptop hardware issues, desktop CPU repairs, monitor checks, and keyboard problems.',
    icon: Laptop,
  },
  {
    title: 'Printer & Xerox Services',
    description:
      'Reach out for printer troubleshooting, Xerox/photocopy support, and document printing needs.',
    icon: Printer,
  },
  {
    title: 'General IT Assistance',
    description:
      'Ask about computer accessories, desktop setups, software troubleshooting, and ongoing IT support.',
    icon: Headphones,
  },
] as const;

export function ContactPage() {
  const { business, seo, services, whatsappUrl, submitEnquiry } = useSiteData();
  const [searchParams] = useSearchParams();
  const formSectionRef = useRef<HTMLElement | null>(null);

  const serviceOptions =
    services.length > 0
      ? services.map((s) => s.title)
      : [...FALLBACK_ENQUIRY_SERVICE_OPTIONS];

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [selectedService, setSelectedService] = useState<string>(() =>
    resolveServiceOption(searchParams.get('service'), serviceOptions),
  );
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<
    (EnquiryPayload & { referenceId: string }) | null
  >(null);

  useEffect(() => {
    const mapped = resolveServiceOption(
      searchParams.get('service'),
      serviceOptions,
    );
    if (mapped) {
      setSelectedService(mapped);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const scrollToEnquiryForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Build visible contact cards strictly from non-empty live business settings
  const contactCards = [
    business.phone.trim()
      ? {
          id: 'call-us',
          label: 'Call Us',
          value: business.phone,
          href: `tel:${business.phone.replace(/\s+/g, '')}`,
          icon: Phone,
          external: false,
        }
      : null,
    business.whatsappNumber.trim() && whatsappUrl
      ? {
          id: 'whatsapp',
          label: 'WhatsApp',
          value: business.whatsappDisplay || `+${business.whatsappNumber}`,
          href: whatsappUrl,
          icon: MessageCircle,
          external: true,
          buttonLabel: 'Chat on WhatsApp',
        }
      : null,
    business.address.trim()
      ? {
          id: 'visit-shop',
          label: 'Visit Our Shop',
          value: business.landmark.trim()
            ? `${business.address} (${business.landmark})`
            : business.address,
          href: '#find-our-shop',
          icon: MapPin,
          external: false,
        }
      : null,
    business.openingHours.trim()
      ? {
          id: 'business-hours',
          label: 'Business Hours',
          value: business.openingHours,
          href: null,
          icon: Clock,
          external: false,
        }
      : null,
    business.email.trim()
      ? {
          id: 'email-us',
          label: 'Email Us',
          value: business.email,
          href: `mailto:${business.email}`,
          icon: Mail,
          external: false,
        }
      : null,
  ].filter((card): card is NonNullable<typeof card> => card !== null);

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = fullName.trim();
    const cleanedPhone = phoneNumber.replace(/[\s\-()]/g, '');
    const trimmedEmail = emailAddress.trim();
    const trimmedMsg = message.trim();

    if (trimmedName.length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    // Valid Indian mobile number: 10 digits starting with 6-9 (optional +91, 91, or 0 prefix)
    if (!/^(?:\+?91|0)?[6-9]\d{9}$/.test(cleanedPhone)) {
      nextErrors.phoneNumber =
        'Please enter a valid 10-digit Indian mobile number.';
    }

    if (
      trimmedEmail.length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      nextErrors.emailAddress = 'Please enter a valid email address.';
    }

    if (!selectedService) {
      nextErrors.selectedService = 'Please select the service you need.';
    }

    if (trimmedMsg.length < 10) {
      nextErrors.message =
        'Please describe your requirement (at least 10 characters).';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitError('');
    setIsSubmitting(true);

    const payload: EnquiryPayload = {
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
      emailAddress: emailAddress.trim(),
      selectedService,
      message: message.trim(),
    };

    try {
      const result = await submitEnquiry({
        ...payload,
        sourcePage: 'contact',
      });
      setSubmittedData({
        ...payload,
        referenceId: result.referenceId,
      });
    } catch (error) {
      setSubmitError(
        extractReadableError(
          error,
          'Unable to submit your enquiry right now. Please try again or contact us on WhatsApp.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSubmittedData(null);
    setFullName('');
    setPhoneNumber('');
    setEmailAddress('');
    setSelectedService('');
    setMessage('');
    setErrors({});
    setSubmitError('');
  };

  return (
    <>
      <PageMeta
        title={seo.contactTitle}
        description={seo.contactDescription}
      />

      {/* 1. CONTACT HERO SECTION */}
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
                <ChevronRight
                  className="h-3.5 w-3.5 text-blue-300/60"
                  aria-hidden="true"
                />
                <span className="text-white">Contact Us</span>
              </nav>

              <p className="text-sm sm:text-base font-semibold text-[#3B99FF] mb-2">
                {SITE_CONFIG.businessName} &middot; {SITE_CONFIG.tagline}
              </p>

              <h1 className="font-display text-[clamp(2.15rem,4vw,3.4rem)] font-extrabold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
                Get in Touch with {SITE_CONFIG.displayName}
              </h1>

              <p className="mt-4 text-base sm:text-lg leading-relaxed text-blue-100/85 max-w-xl">
                Need CCTV installation, CCTV repairing, laptop servicing or any
                IT support? Send us your enquiry.
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={scrollToEnquiryForm}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap cursor-pointer"
                >
                  <span>Send an Enquiry</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-[#087BFF]/45 bg-[#041229] blue-glow-frame">
                <img
                  src={MEDIA_ASSETS.heroTechCompositeSrc}
                  alt="CCTV camera, desktop computer, laptop, and printer IT solutions at Prith Infotech"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover aspect-[4/3]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CONTACT INFORMATION SECTION (Renders only cards with populated config values) */}
      {contactCards.length > 0 && (
        <section className="bg-white py-14 sm:py-16 border-b border-[#DCE7F8]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#061A3A]">
                Direct Contact Details
              </h2>
            </div>

            <div
              className={
                contactCards.length === 1
                  ? 'max-w-md mx-auto'
                  : contactCards.length === 2
                    ? 'grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl mx-auto'
                    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
              }
            >
              {contactCards.map((card) => {
                const Icon = card.icon;
                const isWhatsAppCard = card.id === 'whatsapp';
                return (
                  <div
                    key={card.id}
                    className="service-card rounded-2xl p-6 flex items-start gap-4"
                  >
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-xl shrink-0 ${
                        isWhatsAppCard
                          ? 'bg-[#128C4A] text-white'
                          : 'bg-[#F4F8FF] text-[#087BFF]'
                      }`}
                    >
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-base font-bold text-[#061A3A]">
                        {card.label}
                      </h3>
                      {card.href ? (
                        <a
                          href={card.href}
                          target={card.external ? '_blank' : undefined}
                          rel={card.external ? 'noopener noreferrer' : undefined}
                          className="mt-1 inline-block text-sm font-semibold text-[#087BFF] hover:underline break-words tabular-nums"
                        >
                          {card.value}
                        </a>
                      ) : (
                        <p className="mt-1 text-sm text-slate-600 break-words">
                          {card.value}
                        </p>
                      )}

                      {'buttonLabel' in card && card.buttonLabel && card.href && (
                        <div className="mt-4">
                          <a
                            href={card.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#128C4A] hover:bg-[#0F763E] px-5 py-2.5 text-sm font-semibold text-white transition-colors shadow-sm whitespace-nowrap"
                          >
                            <MessageCircle
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                            <span>{card.buttonLabel}</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 3. INQUIRY FORM */}
      <section
        id="enquiry-form"
        ref={formSectionRef}
        className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8]"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-sm font-semibold text-[#087BFF] mb-2">
              Service Enquiry
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Send Your Enquiry
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Complete the form below with your name, mobile number, and service
              requirement.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#DCE7F8] p-6 sm:p-8 lg:p-10 shadow-sm">
            {submittedData ? (
              <div
                role="status"
                className="rounded-xl bg-[#F4F8FF] border border-[#087BFF]/35 p-6 sm:p-7 space-y-4"
              >
                <div className="flex items-center gap-3 text-[#061A3A]">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#087BFF] text-white shrink-0">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-bold">
                      Enquiry Received
                    </h3>
                    <p className="text-xs font-medium text-[#087BFF] tabular-nums">
                      Reference: {submittedData.referenceId}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  Thank you, <span className="font-semibold text-[#061A3A]">{submittedData.fullName}</span>.
                  Your enquiry for{' '}
                  <span className="font-semibold text-[#061A3A]">
                    {submittedData.selectedService}
                  </span>{' '}
                  has been saved and received by our team. We will get back to you shortly.
                </p>

                <div className="rounded-lg bg-white border border-[#DCE7F8] p-4 text-xs sm:text-sm text-slate-600 space-y-1.5">
                  <p>
                    <span className="font-semibold text-[#061A3A]">Phone:</span>{' '}
                    {submittedData.phoneNumber}
                  </p>
                  {submittedData.emailAddress && (
                    <p>
                      <span className="font-semibold text-[#061A3A]">Email:</span>{' '}
                      {submittedData.emailAddress}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold text-[#061A3A]">Service:</span>{' '}
                    {submittedData.selectedService}
                  </p>
                  <p>
                    <span className="font-semibold text-[#061A3A]">Message:</span>{' '}
                    {submittedData.message}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white btn-blue-glow cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                  <Link
                    to="/support"
                    className="text-sm font-semibold text-[#087BFF] hover:underline"
                  >
                    Go to Get Support &rarr;
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="enquiry-full-name"
                      className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                    >
                      Full Name <span className="text-[#F20D20]">*</span>
                    </label>
                    <input
                      id="enquiry-full-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) {
                          setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }
                      }}
                      placeholder="Enter your full name"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={
                        errors.fullName ? 'enquiry-full-name-error' : undefined
                      }
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm text-[#061A3A] focus:bg-white focus:outline-none ${
                        errors.fullName
                          ? 'border-[#F20D20] bg-red-50/40'
                          : 'border-[#DCE7F8] bg-[#F4F8FF]/50 focus:border-[#087BFF]'
                      }`}
                    />
                    {errors.fullName && (
                      <p
                        id="enquiry-full-name-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#F20D20]"
                      >
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                    >
                      Phone Number <span className="text-[#F20D20]">*</span>
                    </label>
                    <input
                      id="enquiry-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => {
                        setPhoneNumber(e.target.value);
                        if (errors.phoneNumber) {
                          setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                        }
                      }}
                      placeholder="10-digit mobile number"
                      aria-invalid={Boolean(errors.phoneNumber)}
                      aria-describedby={
                        errors.phoneNumber ? 'enquiry-phone-error' : undefined
                      }
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm text-[#061A3A] focus:bg-white focus:outline-none ${
                        errors.phoneNumber
                          ? 'border-[#F20D20] bg-red-50/40'
                          : 'border-[#DCE7F8] bg-[#F4F8FF]/50 focus:border-[#087BFF]'
                      }`}
                    />
                    {errors.phoneNumber && (
                      <p
                        id="enquiry-phone-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#F20D20]"
                      >
                        {errors.phoneNumber}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="enquiry-email"
                      className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                    >
                      Email Address{' '}
                      <span className="text-xs font-normal text-slate-500">
                        (Optional)
                      </span>
                    </label>
                    <input
                      id="enquiry-email"
                      type="email"
                      value={emailAddress}
                      onChange={(e) => {
                        setEmailAddress(e.target.value);
                        if (errors.emailAddress) {
                          setErrors((prev) => ({ ...prev, emailAddress: undefined }));
                        }
                      }}
                      placeholder="name@example.com"
                      aria-invalid={Boolean(errors.emailAddress)}
                      aria-describedby={
                        errors.emailAddress ? 'enquiry-email-error' : undefined
                      }
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm text-[#061A3A] focus:bg-white focus:outline-none ${
                        errors.emailAddress
                          ? 'border-[#F20D20] bg-red-50/40'
                          : 'border-[#DCE7F8] bg-[#F4F8FF]/50 focus:border-[#087BFF]'
                      }`}
                    />
                    {errors.emailAddress && (
                      <p
                        id="enquiry-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#F20D20]"
                      >
                        {errors.emailAddress}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-service"
                      className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                    >
                      Select Service <span className="text-[#F20D20]">*</span>
                    </label>
                    <select
                      id="enquiry-service"
                      required
                      value={selectedService}
                      onChange={(e) => {
                        setSelectedService(e.target.value);
                        if (errors.selectedService) {
                          setErrors((prev) => ({
                            ...prev,
                            selectedService: undefined,
                          }));
                        }
                      }}
                      aria-invalid={Boolean(errors.selectedService)}
                      aria-describedby={
                        errors.selectedService ? 'enquiry-service-error' : undefined
                      }
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm text-[#061A3A] focus:bg-white focus:outline-none ${
                        errors.selectedService
                          ? 'border-[#F20D20] bg-red-50/40'
                          : 'border-[#DCE7F8] bg-[#F4F8FF]/50 focus:border-[#087BFF]'
                      }`}
                    >
                      <option value="">-- Choose a service --</option>
                      {serviceOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.selectedService && (
                      <p
                        id="enquiry-service-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#F20D20]"
                      >
                        {errors.selectedService}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enquiry-message"
                    className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                  >
                    Your Message <span className="text-[#F20D20]">*</span>
                  </label>
                  <textarea
                    id="enquiry-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    placeholder="Describe your CCTV installation, laptop repairing, computer or printing requirement..."
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? 'enquiry-message-error' : undefined
                    }
                    className={`w-full rounded-lg border px-4 py-2.5 text-sm text-[#061A3A] focus:bg-white focus:outline-none ${
                      errors.message
                        ? 'border-[#F20D20] bg-red-50/40'
                        : 'border-[#DCE7F8] bg-[#F4F8FF]/50 focus:border-[#087BFF]'
                    }`}
                  />
                  {errors.message && (
                    <p
                      id="enquiry-message-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#F20D20]"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#F20D20]/30 bg-red-50 px-4 py-3 text-xs sm:text-sm font-medium text-[#F20D20]"
                  >
                    {submitError}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full px-8 py-3 text-sm font-semibold text-white btn-red-gradient disabled:opacity-70 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Processing Enquiry...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Enquiry</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 4. WHY CONTACT US SECTION */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold text-[#087BFF] mb-2">
              How We Can Help
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Why Contact {SITE_CONFIG.displayName}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CONTACT_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="service-card rounded-2xl p-6 flex flex-col"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#087BFF]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#061A3A]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. LOCATION / FIND OUR SHOP SECTION */}
      <section
        id="find-our-shop"
        className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8] scroll-mt-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold text-[#087BFF] mb-2">
              Shop Location &amp; Directions
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Find Our Shop
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Visit {business.businessName} at {business.address}.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#DCE7F8] bg-white shadow-md">
                <img
                  src={MEDIA_ASSETS.shopPhotoSrc}
                  alt={`${business.businessName} actual shop storefront`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover aspect-[3/4]"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl bg-white border border-[#DCE7F8] p-5 sm:p-8 shadow-sm space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#087BFF] shrink-0">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold text-[#061A3A]">
                      {business.businessName}
                    </h3>
                    <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-700 leading-relaxed break-words">
                      {business.address}
                    </p>
                    {business.landmark && (
                      <p className="mt-1 text-xs sm:text-sm font-semibold text-[#087BFF]">
                        Landmark: {business.landmark}
                      </p>
                    )}
                  </div>
                </div>

                {/* Interactive Google Map */}
                <div className="w-full h-[320px] sm:h-[380px] lg:h-[420px] overflow-hidden rounded-xl border border-[#DCE7F8] bg-[#F4F8FF]">
                  {isSafePublicUrl(business.googleMapsEmbedUrl) && (
                    <iframe
                      title={`${business.businessName} Location Map`}
                      src={business.googleMapsEmbedUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-full w-full border-0"
                      allowFullScreen
                    />
                  )}
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">
                  Map view shows the general {business.landmark || business.address} area.
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                  {isSafePublicUrl(business.googleMapsDirectionsUrl) && (
                    <a
                      href={business.googleMapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap"
                    >
                      <Navigation className="h-4 w-4" aria-hidden="true" />
                      <span>Get Directions</span>
                    </a>
                  )}

                  {isSafePublicUrl(business.googleMapsSearchUrl) && (
                    <a
                      href={business.googleMapsSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-[#087BFF]/40 bg-[#F4F8FF] px-5 py-3 text-xs sm:text-sm font-semibold text-[#061A3A] hover:border-[#087BFF] hover:text-[#087BFF] transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="h-4 w-4 text-[#087BFF]" aria-hidden="true" />
                      <span>Open in Google Maps</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SUPPORT CTA */}
      <section className="bg-navy-hero text-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Need Immediate Assistance?
          </h2>
          <p className="mt-4 text-base sm:text-lg text-blue-100/85 max-w-2xl mx-auto">
            Tell us what technical support you need. Our team will help you with
            the right service.
          </p>

          <div className="mt-8">
            <Link
              to="/support"
              className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap"
            >
              <span>Get Support</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
