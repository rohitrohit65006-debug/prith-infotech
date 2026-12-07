import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Copy,
  Cpu,
  FileText,
  HardDrive,
  Headphones,
  ImagePlus,
  Keyboard,
  Laptop,
  Loader2,
  MessageCircle,
  MessageSquare,
  Monitor,
  Package,
  Printer,
  Send,
  ShieldCheck,
  Trash2,
  Wrench,
} from 'lucide-react';
import { PageMeta } from '../components/common/PageMeta';
import { ServiceMedia } from '../components/common/MediaSlot';
import { MEDIA_ASSETS } from '../config/media';
import { SITE_CONFIG } from '../config/siteConfig';
import { useSiteData } from '../context/SiteDataContext';
import { extractReadableError } from '../lib/firestoreErrors';
import { uploadImageToStorage, validateImageFile } from '../lib/storageUpload';

function resolveCategoryIcon(serviceId: string, category: string) {
  if (serviceId.includes('cctv') && serviceId.includes('repair')) return Wrench;
  if (serviceId.includes('cctv')) return Camera;
  if (serviceId.includes('laptop')) return Laptop;
  if (serviceId.includes('cpu')) return Cpu;
  if (serviceId.includes('monitor')) return Monitor;
  if (serviceId.includes('keyboard')) return Keyboard;
  if (serviceId.includes('xerox')) return Copy;
  if (serviceId.includes('printing')) return FileText;
  if (serviceId.includes('printer')) return Printer;
  if (serviceId.includes('accessories')) return Package;
  if (serviceId.includes('computer') || serviceId.includes('desktop')) {
    return HardDrive;
  }
  if (category === 'printer') return Printer;
  if (category === 'computer') return HardDrive;
  return Headphones;
}

const SUPPORT_PROCESS_STEPS = [
  {
    step: 'Step 1',
    title: 'Select Your Service',
    description: 'Choose the service for which you need assistance.',
    icon: ClipboardList,
  },
  {
    step: 'Step 2',
    title: 'Explain Your Issue',
    description: 'Describe your technical problem or requirement.',
    icon: MessageSquare,
  },
  {
    step: 'Step 3',
    title: 'Submit Your Request',
    description: 'Submit your details through the support form.',
    icon: Send,
  },
  {
    step: 'Step 4',
    title: 'Assistance',
    description:
      'Our technical team reviews your submitted ticket and contacts you shortly.',
    icon: ShieldCheck,
  },
] as const;

const SUPPORT_FAQS = [
  {
    id: 'sup-faq-1',
    question: 'Which CCTV services do you provide?',
    answer:
      'Prith Infotech provides indoor and outdoor CCTV camera installation, DVR/NVR setup, system configuration, mobile viewing assistance, and CCTV camera repairing.',
  },
  {
    id: 'sup-faq-2',
    question: 'Do you repair existing CCTV systems?',
    answer:
      'Yes. We troubleshoot camera not working issues, wiring and connectivity faults, power supply problems, and DVR/NVR system errors.',
  },
  {
    id: 'sup-faq-3',
    question: 'Can I request laptop and computer repairing?',
    answer:
      'Yes. Select Laptop Repairing, Computer / Desktop Repairing, CPU Repairing, Monitor Repairing, or Keyboard Repairing above to prefill your request in the form.',
  },
  {
    id: 'sup-faq-4',
    question: 'Can I upload a picture of my technical issue?',
    answer:
      'Yes. The support form includes an optional image upload field (JPG, PNG, or WebP up to 5 MB) so you can attach a photo of the device or issue.',
  },
  {
    id: 'sup-faq-5',
    question: 'How can I submit a service request?',
    answer:
      'Click any service card above or scroll down to the Support Request Form, fill in your name, mobile number, service category, and problem details, and click Submit Support Request.',
  },
] as const;

interface SupportPayload {
  fullName: string;
  mobileNumber: string;
  emailAddress: string;
  selectedService: string;
  details: string;
  attachmentName: string | null;
}

interface SupportFormErrors {
  fullName?: string;
  mobileNumber?: string;
  emailAddress?: string;
  selectedService?: string;
  details?: string;
  attachment?: string;
}

export function SupportPage() {
  const { business, seo, services, whatsappUrl, submitSupportRequest } =
    useSiteData();
  const formSectionRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [details, setDetails] = useState('');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [errors, setErrors] = useState<SupportFormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<
    (SupportPayload & { ticketRef: string }) | null
  >(null);

  const [openFaqId, setOpenFaqId] = useState<string | null>(SUPPORT_FAQS[0].id);

  const supportCategories = services.map((service) => ({
    id: service.id,
    title: service.title,
    description: service.description,
    icon: resolveCategoryIcon(service.id, service.category),
    isPrimary: service.category === 'core',
  }));

  const whatsappReady = Boolean(business.whatsappNumber.trim() && whatsappUrl);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const scrollToSupportForm = () => {
    formSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectCategoryCard = (serviceTitle: string) => {
    setSubmittedTicket(null);
    setSelectedService(serviceTitle);
    setErrors((prev) => ({ ...prev, selectedService: undefined }));
    scrollToSupportForm();
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file, false);
    if (validationError) {
      setErrors((prev) => ({
        ...prev,
        attachment: validationError,
      }));
      e.target.value = '';
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setErrors((prev) => ({ ...prev, attachment: undefined }));
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setErrors((prev) => ({ ...prev, attachment: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = (): SupportFormErrors => {
    const nextErrors: SupportFormErrors = {};
    const trimmedName = fullName.trim();
    const cleanedMobile = mobileNumber.replace(/[\s\-()]/g, '');
    const trimmedEmail = emailAddress.trim();
    const trimmedDetails = details.trim();

    if (trimmedName.length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    if (!/^(?:\+?91|0)?[6-9]\d{9}$/.test(cleanedMobile)) {
      nextErrors.mobileNumber =
        'Please enter a valid 10-digit Indian mobile number.';
    }

    if (
      trimmedEmail.length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)
    ) {
      nextErrors.emailAddress = 'Please enter a valid email address.';
    }

    if (!selectedService) {
      nextErrors.selectedService = 'Please select a support service category.';
    }

    if (trimmedDetails.length < 10) {
      nextErrors.details =
        'Please describe your technical problem or requirement (at least 10 characters).';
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

    const payload: SupportPayload = {
      fullName: fullName.trim(),
      mobileNumber: mobileNumber.trim(),
      emailAddress: emailAddress.trim(),
      selectedService,
      details: details.trim(),
      attachmentName: selectedFile ? selectedFile.name : null,
    };

    try {
      let attachmentUrl = '';
      if (selectedFile) {
        const ticketFolder = `ticket-${Date.now()}`;
        attachmentUrl = await uploadImageToStorage(
          'support-attachments',
          selectedFile,
          ticketFolder,
        );
      }

      const result = await submitSupportRequest({
        fullName: payload.fullName,
        mobileNumber: payload.mobileNumber,
        emailAddress: payload.emailAddress,
        selectedService: payload.selectedService,
        details: payload.details,
        attachmentUrl,
        attachmentName: payload.attachmentName || '',
      });

      setSubmittedTicket({
        ...payload,
        ticketRef: result.ticketRef,
      });
    } catch (error) {
      setSubmitError(
        extractReadableError(
          error,
          'Unable to submit your support request right now. Please try again or reach us via WhatsApp.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetSupportForm = () => {
    setSubmittedTicket(null);
    setFullName('');
    setMobileNumber('');
    setEmailAddress('');
    setSelectedService('');
    setDetails('');
    handleRemoveFile();
    setErrors({});
    setSubmitError('');
  };

  return (
    <>
      <PageMeta
        title={seo.supportTitle}
        description={seo.supportDescription}
      />

      {/* 1. SUPPORT HERO SECTION */}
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
                <span className="text-white">Get Support</span>
              </nav>

              <p className="text-sm sm:text-base font-semibold text-[#3B99FF] mb-2">
                {SITE_CONFIG.businessName} &middot; Technical Support
              </p>

              <h1 className="font-display text-[clamp(2.15rem,4vw,3.4rem)] font-extrabold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
                How Can We Help You?
              </h1>

              <p className="mt-4 text-base sm:text-lg leading-relaxed text-blue-100/85 max-w-xl">
                Get technical assistance for CCTV cameras, laptops, computers,
                printers and other IT services.
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={scrollToSupportForm}
                  className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap cursor-pointer"
                >
                  <span>Submit Support Request</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4 rounded-2xl border border-[#087BFF]/45 bg-[#041229]/85 p-4 blue-glow-frame">
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <ServiceMedia
                    src={MEDIA_ASSETS.serviceImages.cctvRepairing}
                    alt="Technician diagnosing CCTV camera and surveillance DVR hardware"
                    aspectClass="aspect-[4/3]"
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <ServiceMedia
                    src={MEDIA_ASSETS.serviceImages.laptopRepairing}
                    alt="Laptop and computer technical repair workbench"
                    aspectClass="aspect-[4/3]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CHOOSE YOUR SUPPORT CATEGORY */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-sm font-semibold text-[#087BFF] mb-2">
              Quick Selection
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Choose Your Support Category
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Select a category below to automatically prefill it in the support
              request form.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {supportCategories.map((category) => {
              const Icon = category.icon;
              const isSelected = selectedService === category.title;
              return (
                <div
                  key={category.id}
                  onClick={() => handleSelectCategoryCard(category.title)}
                  className={`group rounded-2xl p-5 flex flex-col justify-between cursor-pointer transition-all duration-150 ${
                    isSelected
                      ? 'bg-[#F4F8FF] border-2 border-[#087BFF] shadow-md'
                      : category.isPrimary
                        ? 'primary-service-card'
                        : 'service-card'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3.5">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                          isSelected
                            ? 'bg-[#087BFF] text-white'
                            : 'bg-[#F4F8FF] text-[#087BFF]'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      {category.isPrimary && (
                        <span className="text-xs font-semibold text-[#087BFF]">
                          Core Support
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-base font-bold text-[#061A3A]">
                      {category.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {category.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#DCE7F8]">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectCategoryCard(category.title);
                      }}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white btn-red-gradient whitespace-nowrap cursor-pointer"
                    >
                      <span>Request Support</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. SUPPORT REQUEST FORM */}
      <section
        id="support-form"
        ref={formSectionRef}
        className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8]"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-sm font-semibold text-[#087BFF] mb-2">
              Service Ticket
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Support Request Form
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600">
              Fill out the details of your technical issue and optionally attach
              a photograph of the product or error.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#DCE7F8] p-6 sm:p-8 lg:p-10 shadow-sm">
            {submittedTicket ? (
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
                      Support Request Submitted
                    </h3>
                    <p className="text-xs font-medium text-[#087BFF] tabular-nums">
                      Reference: {submittedTicket.ticketRef}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  Thank you,{' '}
                  <span className="font-semibold text-[#061A3A]">
                    {submittedTicket.fullName}
                  </span>
                  . Your support request for{' '}
                  <span className="font-semibold text-[#061A3A]">
                    {submittedTicket.selectedService}
                  </span>{' '}
                  has been saved in our system. Our technical team will review
                  your ticket and reach out shortly.
                </p>

                <div className="rounded-lg bg-white border border-[#DCE7F8] p-4 text-xs sm:text-sm text-slate-600 space-y-1.5">
                  <p>
                    <span className="font-semibold text-[#061A3A]">Mobile:</span>{' '}
                    {submittedTicket.mobileNumber}
                  </p>
                  {submittedTicket.emailAddress && (
                    <p>
                      <span className="font-semibold text-[#061A3A]">Email:</span>{' '}
                      {submittedTicket.emailAddress}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold text-[#061A3A]">Service:</span>{' '}
                    {submittedTicket.selectedService}
                  </p>
                  <p>
                    <span className="font-semibold text-[#061A3A]">Details:</span>{' '}
                    {submittedTicket.details}
                  </p>
                  {submittedTicket.attachmentName && (
                    <p>
                      <span className="font-semibold text-[#061A3A]">
                        Attached Image:
                      </span>{' '}
                      {submittedTicket.attachmentName}
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleResetSupportForm}
                    className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white btn-blue-glow cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="support-full-name"
                      className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                    >
                      Full Name <span className="text-[#F20D20]">*</span>
                    </label>
                    <input
                      id="support-full-name"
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
                        errors.fullName ? 'support-name-error' : undefined
                      }
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm text-[#061A3A] focus:bg-white focus:outline-none ${
                        errors.fullName
                          ? 'border-[#F20D20] bg-red-50/40'
                          : 'border-[#DCE7F8] bg-[#F4F8FF]/50 focus:border-[#087BFF]'
                      }`}
                    />
                    {errors.fullName && (
                      <p
                        id="support-name-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#F20D20]"
                      >
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="support-mobile"
                      className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                    >
                      Mobile Number <span className="text-[#F20D20]">*</span>
                    </label>
                    <input
                      id="support-mobile"
                      type="tel"
                      inputMode="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => {
                        setMobileNumber(e.target.value);
                        if (errors.mobileNumber) {
                          setErrors((prev) => ({
                            ...prev,
                            mobileNumber: undefined,
                          }));
                        }
                      }}
                      placeholder="10-digit Indian mobile number"
                      aria-invalid={Boolean(errors.mobileNumber)}
                      aria-describedby={
                        errors.mobileNumber ? 'support-mobile-error' : undefined
                      }
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm text-[#061A3A] focus:bg-white focus:outline-none ${
                        errors.mobileNumber
                          ? 'border-[#F20D20] bg-red-50/40'
                          : 'border-[#DCE7F8] bg-[#F4F8FF]/50 focus:border-[#087BFF]'
                      }`}
                    />
                    {errors.mobileNumber && (
                      <p
                        id="support-mobile-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#F20D20]"
                      >
                        {errors.mobileNumber}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="support-email"
                      className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                    >
                      Email Address{' '}
                      <span className="text-xs font-normal text-slate-500">
                        (Optional)
                      </span>
                    </label>
                    <input
                      id="support-email"
                      type="email"
                      value={emailAddress}
                      onChange={(e) => {
                        setEmailAddress(e.target.value);
                        if (errors.emailAddress) {
                          setErrors((prev) => ({
                            ...prev,
                            emailAddress: undefined,
                          }));
                        }
                      }}
                      placeholder="name@example.com"
                      aria-invalid={Boolean(errors.emailAddress)}
                      aria-describedby={
                        errors.emailAddress ? 'support-email-error' : undefined
                      }
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm text-[#061A3A] focus:bg-white focus:outline-none ${
                        errors.emailAddress
                          ? 'border-[#F20D20] bg-red-50/40'
                          : 'border-[#DCE7F8] bg-[#F4F8FF]/50 focus:border-[#087BFF]'
                      }`}
                    />
                    {errors.emailAddress && (
                      <p
                        id="support-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#F20D20]"
                      >
                        {errors.emailAddress}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="support-service-select"
                      className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                    >
                      Select Service <span className="text-[#F20D20]">*</span>
                    </label>
                    <select
                      id="support-service-select"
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
                        errors.selectedService
                          ? 'support-service-error'
                          : undefined
                      }
                      className={`w-full rounded-lg border px-4 py-2.5 text-sm text-[#061A3A] focus:bg-white focus:outline-none ${
                        errors.selectedService
                          ? 'border-[#F20D20] bg-red-50/40'
                          : 'border-[#DCE7F8] bg-[#F4F8FF]/50 focus:border-[#087BFF]'
                      }`}
                    >
                      <option value="">-- Choose a support service --</option>
                      {supportCategories.map((category) => (
                        <option key={category.id} value={category.title}>
                          {category.title}
                        </option>
                      ))}
                    </select>
                    {errors.selectedService && (
                      <p
                        id="support-service-error"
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
                    htmlFor="support-details-text"
                    className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                  >
                    Problem / Requirement Details{' '}
                    <span className="text-[#F20D20]">*</span>
                  </label>
                  <textarea
                    id="support-details-text"
                    rows={4}
                    required
                    value={details}
                    onChange={(e) => {
                      setDetails(e.target.value);
                      if (errors.details) {
                        setErrors((prev) => ({ ...prev, details: undefined }));
                      }
                    }}
                    placeholder="Explain the technical issue, device model, or installation requirement..."
                    aria-invalid={Boolean(errors.details)}
                    aria-describedby={
                      errors.details ? 'support-details-error' : undefined
                    }
                    className={`w-full rounded-lg border px-4 py-2.5 text-sm text-[#061A3A] focus:bg-white focus:outline-none ${
                      errors.details
                        ? 'border-[#F20D20] bg-red-50/40'
                        : 'border-[#DCE7F8] bg-[#F4F8FF]/50 focus:border-[#087BFF]'
                    }`}
                  />
                  {errors.details && (
                    <p
                      id="support-details-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#F20D20]"
                    >
                      {errors.details}
                    </p>
                  )}
                </div>

                {/* Optional Image Upload */}
                <div>
                  <label
                    htmlFor="support-image-upload"
                    className="block text-sm font-semibold text-[#061A3A] mb-1.5"
                  >
                    Upload Image{' '}
                    <span className="text-xs font-normal text-slate-500">
                      (Optional — JPG, PNG, WebP up to 5 MB)
                    </span>
                  </label>

                  {!selectedFile ? (
                    <label
                      htmlFor="support-image-upload"
                      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#087BFF]/45 bg-[#F4F8FF]/60 px-4 py-6 text-center cursor-pointer hover:bg-[#F4F8FF] transition-colors"
                    >
                      <ImagePlus
                        className="h-7 w-7 text-[#087BFF] mb-2"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-[#061A3A]">
                        Click to choose a photo of your product or issue
                      </span>
                      <span className="mt-1 text-xs text-slate-500">
                        Supported formats: JPG, PNG, WebP (max 5 MB)
                      </span>
                      <input
                        ref={fileInputRef}
                        id="support-image-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#DCE7F8] bg-[#F4F8FF]/60 p-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {previewUrl && (
                          <img
                            src={previewUrl}
                            alt="Uploaded issue preview"
                            className="h-14 w-14 rounded-lg object-cover border border-[#DCE7F8] shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#061A3A] truncate">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {(selectedFile.size / 1024).toFixed(0)} KB
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#F20D20]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#F20D20] hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  )}

                  {errors.attachment && (
                    <p
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#F20D20]"
                    >
                      {errors.attachment}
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
                        <span>Submitting Request...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Support Request</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {whatsappReady && whatsappUrl && (
            <div className="mt-6 rounded-2xl bg-white border border-[#DCE7F8] p-6 sm:p-7 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#128C4A] text-white shrink-0 shadow-sm">
                  <MessageCircle className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#061A3A]">
                    WhatsApp Technical Support
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Need quick help? Message our support team directly on
                    WhatsApp at{' '}
                    <span className="font-semibold text-[#061A3A] tabular-nums">
                      {business.whatsappDisplay || `+${business.whatsappNumber}`}
                    </span>
                    .
                  </p>
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#128C4A] hover:bg-[#0F763E] px-6 py-3 text-sm font-semibold text-white transition-colors shadow-sm whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Get Help on WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* 4. HOW OUR SUPPORT PROCESS WORKS */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              How Our Support Process Works
            </h2>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-[#087BFF]/30 via-[#087BFF] to-[#087BFF]/30"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
              {SUPPORT_PROCESS_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl bg-[#F4F8FF]/55 border border-[#DCE7F8] p-6 text-center flex flex-col items-center"
                  >
                    <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#061A3A] text-white ring-4 ring-white shadow-md">
                      <Icon className="h-6 w-6 text-[#3B99FF]" aria-hidden="true" />
                    </div>
                    <p className="text-xs font-bold text-[#087BFF] mb-1">
                      {item.step}
                    </p>
                    <h3 className="font-display text-base font-bold text-[#061A3A]">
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
        </div>
      </section>

      {/* 5. COMMON SUPPORT QUESTIONS */}
      <section className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Common Support Questions
            </h2>
          </div>

          <div className="space-y-3.5">
            {SUPPORT_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-xl bg-white border border-[#DCE7F8] overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer hover:bg-[#F4F8FF]/60 transition-colors"
                  >
                    <span className="font-display text-base font-bold text-[#061A3A]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 text-[#087BFF] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-sm text-slate-600 leading-relaxed border-t border-[#DCE7F8]/70">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              to="/faq"
              className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white btn-blue-glow whitespace-nowrap"
            >
              <span>View All FAQs</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. CONTACT CTA */}
      <section className="bg-navy-hero text-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Still Need Help?
          </h2>
          <p className="mt-4 text-base sm:text-lg text-blue-100/85 max-w-2xl mx-auto">
            Tell us about your requirement and choose the right support option.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {whatsappReady && whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#128C4A] hover:bg-[#0F763E] px-7 py-3 text-sm font-semibold text-white transition-colors shadow-sm whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Get Help on WhatsApp</span>
              </a>
            )}

            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap shrink-0"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/services"
              className="inline-flex items-center justify-center rounded-full border-2 border-white/80 bg-transparent px-7 py-2.5 text-sm font-semibold text-white hover:bg-white hover:text-[#061A3A] transition-colors whitespace-nowrap shrink-0"
            >
              View Services
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
