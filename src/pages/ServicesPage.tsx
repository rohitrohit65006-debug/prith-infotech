import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  FileText,
  HardDrive,
  Headphones,
  Keyboard,
  Laptop,
  Layers,
  MessageSquare,
  Monitor,
  Package,
  PhoneCall,
  Printer,
  Settings,
  ShieldCheck,
  ThumbsUp,
  Wrench,
} from 'lucide-react';
import { PageMeta } from '../components/common/PageMeta';
import { ServiceMedia } from '../components/common/MediaSlot';
import { useSiteData } from '../context/SiteDataContext';
import { MEDIA_ASSETS } from '../config/media';
import { SITE_CONFIG } from '../config/siteConfig';
import type { ServiceDoc } from '../types/cms';

function getServiceIcon(title: string, category: ServiceDoc['category']) {
  const lower = title.toLowerCase();
  if (lower.includes('cctv') && lower.includes('repair')) return Wrench;
  if (lower.includes('cctv')) return Camera;
  if (lower.includes('laptop')) return Laptop;
  if (lower.includes('cpu')) return Cpu;
  if (lower.includes('monitor')) return Monitor;
  if (lower.includes('keyboard')) return Keyboard;
  if (lower.includes('xerox') || lower.includes('photocopy')) return Copy;
  if (lower.includes('printing')) return FileText;
  if (lower.includes('printer')) return Printer;
  if (lower.includes('accessories')) return Package;
  if (lower.includes('computer') || lower.includes('desktop')) return HardDrive;
  if (category === 'printer') return Printer;
  if (category === 'computer') return Settings;
  if (category === 'it') return Headphones;
  return ShieldCheck;
}

const WHY_CHOOSE_SERVICES = [
  { title: 'Technical Support', icon: Headphones },
  { title: 'Reliable Service', icon: ShieldCheck },
  { title: 'Affordable Solutions', icon: Award },
  { title: 'Multiple Services Under One Roof', icon: Layers },
  { title: 'Customer Satisfaction', icon: ThumbsUp },
] as const;

const SERVICE_STEPS = [
  {
    step: '01',
    title: 'Contact Us',
    description: 'Reach out via our Contact or Get Support page with your inquiry.',
    icon: PhoneCall,
  },
  {
    step: '02',
    title: 'Explain Your Problem',
    description: 'Share your CCTV, laptop, computer, or printer requirement.',
    icon: MessageSquare,
  },
  {
    step: '03',
    title: 'Get Technical Assistance',
    description: 'Our team evaluates the requirement or inspects the equipment.',
    icon: Wrench,
  },
  {
    step: '04',
    title: 'Service & Support',
    description: 'Receive practical installation, servicing, and ongoing support.',
    icon: ShieldCheck,
  },
] as const;

const SERVICE_FAQS = [
  {
    id: 'sfaq-1',
    question: 'Do you provide CCTV installation?',
    answer:
      'Yes. Prith Infotech provides indoor and outdoor CCTV camera installation, DVR/NVR setup, wiring, system configuration, and mobile viewing setup for homes, shops, and offices.',
  },
  {
    id: 'sfaq-2',
    question: 'Do you repair CCTV cameras?',
    answer:
      'Yes. We diagnose and repair non-working cameras, connectivity issues, power supply faults, wiring problems, and DVR/NVR equipment.',
  },
  {
    id: 'sfaq-3',
    question: 'Do you provide laptop repairing?',
    answer:
      'Yes. We handle laptop hardware troubleshooting, cleaning and servicing, keyboard and display issues, charging problems, and software troubleshooting.',
  },
  {
    id: 'sfaq-4',
    question: 'Do you provide computer and printer services?',
    answer:
      'Yes. Alongside CCTV and laptop services, we offer desktop computer, CPU, monitor, keyboard, printer repairing, Xerox, and document printing services.',
  },
  {
    id: 'sfaq-5',
    question: 'How can I request a service?',
    answer:
      'Click any Get Service button on this page to send an inquiry through our Contact page, or use the Get Support page to submit a technical service ticket.',
  },
] as const;

export function ServicesPage() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(SERVICE_FAQS[0].id);
  const { services, seo } = useSiteData();

  const coreServices = services.filter((s) => s.category === 'core');
  const computerServices = services.filter((s) => s.category === 'computer');
  const printerServices = services.filter((s) => s.category === 'printer');
  const itServices = services.filter((s) => s.category === 'it');

  return (
    <>
      <PageMeta
        title={seo.servicesTitle}
        description={seo.servicesDescription}
      />

      {/* SECTION 1 – SERVICES HERO BANNER */}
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
                <span className="text-white">Services</span>
              </nav>

              <p className="text-sm sm:text-base font-semibold text-[#3B99FF] mb-2">
                Our Professional Services
              </p>

              <h1 className="font-display text-[clamp(2.15rem,4vw,3.4rem)] font-extrabold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
                Professional IT &amp; Repairing Services
              </h1>

              <p className="mt-3 text-sm sm:text-base font-medium text-blue-200">
                Complete CCTV, Laptop, Computer and IT Solutions Under One Roof.
              </p>

              <p className="mt-4 text-base leading-relaxed text-blue-100/85 max-w-xl">
                From CCTV installation to laptop repairing, Prith Infotech
                provides complete technology service solutions for homes, shops
                and businesses.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-3.5 rounded-2xl border border-[#087BFF]/40 bg-[#041229]/80 p-4 blue-glow-frame">
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <ServiceMedia
                    src={MEDIA_ASSETS.serviceImages.cctvInstallation}
                    alt="CCTV camera installation"
                    aspectClass="aspect-[4/3]"
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <ServiceMedia
                    src={MEDIA_ASSETS.serviceImages.laptopRepairing}
                    alt="Laptop repairing workbench"
                    aspectClass="aspect-[4/3]"
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <ServiceMedia
                    src={MEDIA_ASSETS.serviceImages.cpu}
                    alt="Computer system hardware"
                    aspectClass="aspect-[4/3]"
                  />
                </div>
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <ServiceMedia
                    src={MEDIA_ASSETS.serviceImages.xeroxPrinter}
                    alt="Printer and Xerox machine"
                    aspectClass="aspect-[4/3]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 – OUR MAIN SERVICES */}
      {coreServices.length > 0 && (
        <section className="bg-white py-16 sm:py-20 border-b border-[#DCE7F8]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <p className="text-sm font-semibold text-[#087BFF] mb-2">
                Core Business Services
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
                Our Specialized Services
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
              {coreServices.map((service) => {
                const Icon = getServiceIcon(service.title, service.category);
                return (
                  <article
                    key={service.id}
                    className="group primary-service-card rounded-2xl overflow-hidden flex flex-col"
                  >
                    {service.imageUrl ? (
                      <ServiceMedia
                        src={service.imageUrl}
                        alt={service.title}
                        aspectClass="aspect-[4/3]"
                      />
                    ) : (
                      <div className="aspect-[4/3] bg-[#061A3A] flex items-center justify-center p-6">
                        <div className="h-20 w-20 rounded-2xl bg-[#087BFF]/20 border border-[#087BFF]/45 text-white flex items-center justify-center">
                          <Icon className="h-10 w-10 text-[#3B99FF]" aria-hidden="true" />
                        </div>
                      </div>
                    )}

                    <div className="p-6 sm:p-7 flex flex-1 flex-col">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F8FF] text-[#087BFF] shrink-0">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h3 className="font-display text-xl font-bold text-[#061A3A]">
                          {service.title}
                        </h3>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed mb-5">
                        {service.description}
                      </p>

                      {service.includes && service.includes.length > 0 && (
                        <div className="pt-4 border-t border-[#DCE7F8] flex-1">
                          <p className="text-xs font-bold text-[#061A3A] mb-3">
                            Services Include:
                          </p>
                          <ul className="space-y-2">
                            {service.includes.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2 text-sm text-slate-600"
                              >
                                <Check
                                  className="h-4 w-4 text-[#087BFF] shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mt-6 pt-5 border-t border-[#DCE7F8]">
                        <Link
                          to={`/contact?service=${encodeURIComponent(service.title)}`}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap"
                        >
                          <span>Get Service</span>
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
      )}

      {/* SECTION 3 – OTHER COMPUTER SERVICES */}
      {computerServices.length > 0 && (
        <section className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
                Computer &amp; Hardware Repairing
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {computerServices.map((service) => {
                const Icon = getServiceIcon(service.title, service.category);
                return (
                  <article
                    key={service.id}
                    className="group service-card rounded-2xl overflow-hidden flex flex-col"
                  >
                    {service.imageUrl ? (
                      <ServiceMedia
                        src={service.imageUrl}
                        alt={service.title}
                        aspectClass="aspect-[4/3]"
                      />
                    ) : (
                      <div className="aspect-[4/3] bg-[#061A3A] flex items-center justify-center p-6">
                        <div className="h-20 w-20 rounded-2xl bg-[#087BFF]/20 border border-[#087BFF]/45 text-white flex items-center justify-center">
                          <Icon className="h-10 w-10 text-[#3B99FF]" aria-hidden="true" />
                        </div>
                      </div>
                    )}

                    <div className="p-6 flex flex-1 flex-col">
                      <div className="flex items-center gap-2.5 mb-2.5">
                        <Icon className="h-5 w-5 text-[#087BFF] shrink-0" aria-hidden="true" />
                        <h3 className="font-display text-lg font-bold text-[#061A3A]">
                          {service.title}
                        </h3>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed flex-1">
                        {service.description}
                      </p>

                      <div className="mt-5 pt-4 border-t border-[#DCE7F8]">
                        <Link
                          to={`/contact?service=${encodeURIComponent(service.title)}`}
                          className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap"
                        >
                          <span>Get Service</span>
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
      )}

      {/* SECTION 4 – PRINTER & PRINTING SERVICES */}
      {printerServices.length > 0 && (
        <section className="bg-white py-16 sm:py-20 border-b border-[#DCE7F8]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
                Printer, Xerox &amp; Printing Services
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {printerServices.map((service) => {
                const Icon = getServiceIcon(service.title, service.category);
                return (
                  <article
                    key={service.id}
                    className="group service-card rounded-2xl overflow-hidden flex flex-col"
                  >
                    {service.imageUrl ? (
                      <ServiceMedia
                        src={service.imageUrl}
                        alt={service.title}
                        aspectClass="aspect-[4/3]"
                      />
                    ) : (
                      <div className="aspect-[4/3] bg-[#061A3A] flex items-center justify-center p-6">
                        <div className="h-20 w-20 rounded-2xl bg-[#087BFF]/20 border border-[#087BFF]/45 text-white flex items-center justify-center">
                          <Icon className="h-10 w-10 text-[#3B99FF]" aria-hidden="true" />
                        </div>
                      </div>
                    )}

                    <div className="p-6 flex flex-1 flex-col">
                      <div className="flex items-center gap-2.5 mb-2.5">
                        <Icon className="h-5 w-5 text-[#087BFF] shrink-0" aria-hidden="true" />
                        <h3 className="font-display text-lg font-bold text-[#061A3A]">
                          {service.title}
                        </h3>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed flex-1">
                        {service.description}
                      </p>

                      <div className="mt-5 pt-4 border-t border-[#DCE7F8]">
                        <Link
                          to={`/contact?service=${encodeURIComponent(service.title)}`}
                          className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap"
                        >
                          <span>Get Service</span>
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
      )}

      {/* SECTION 4B – ACCESSORIES & IT SUPPORT SERVICES */}
      {itServices.length > 0 && (
        <section className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
                Computer Accessories &amp; IT Support
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {itServices.map((service) => {
                const Icon = getServiceIcon(service.title, service.category);
                return (
                  <article
                    key={service.id}
                    className="group service-card rounded-2xl overflow-hidden flex flex-col"
                  >
                    {service.imageUrl ? (
                      <ServiceMedia
                        src={service.imageUrl}
                        alt={service.title}
                        aspectClass="aspect-[4/3]"
                      />
                    ) : (
                      <div className="aspect-[4/3] bg-[#061A3A] flex items-center justify-center p-6">
                        <div className="h-20 w-20 rounded-2xl bg-[#087BFF]/20 border border-[#087BFF]/45 text-white flex items-center justify-center">
                          <Icon className="h-10 w-10 text-[#3B99FF]" aria-hidden="true" />
                        </div>
                      </div>
                    )}

                    <div className="p-6 flex flex-1 flex-col">
                      <div className="flex items-center gap-2.5 mb-2.5">
                        <Icon className="h-5 w-5 text-[#087BFF] shrink-0" aria-hidden="true" />
                        <h3 className="font-display text-lg font-bold text-[#061A3A]">
                          {service.title}
                        </h3>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed flex-1">
                        {service.description}
                      </p>

                      <div className="mt-5 pt-4 border-t border-[#DCE7F8]">
                        <Link
                          to={`/contact?service=${encodeURIComponent(service.title)}`}
                          className="inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap"
                        >
                          <span>Get Service</span>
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
      )}

      {/* SECTION 5 – WHY CHOOSE OUR SERVICES */}
      <section className="bg-navy-glow text-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Why Choose {SITE_CONFIG.displayName}?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 lg:divide-x divide-white/15">
            {WHY_CHOOSE_SERVICES.map((item) => {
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

      {/* SECTION 6 – SERVICE PROCESS */}
      <section className="bg-[#F4F8FF] py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              How Our Service Works
            </h2>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-[#087BFF]/30 via-[#087BFF] to-[#087BFF]/30"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
              {SERVICE_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl bg-white border border-[#DCE7F8] p-6 text-center shadow-xs flex flex-col items-center"
                  >
                    <div className="relative mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#061A3A] text-white ring-4 ring-[#F4F8FF] shadow-md">
                      <Icon className="h-6 w-6 text-[#3B99FF]" aria-hidden="true" />
                      <span className="absolute -top-2 -right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F20D20] text-[11px] font-bold text-white tabular-nums">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-[#061A3A]">
                      {item.step}. {item.title}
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

      {/* SECTION 7 – FREQUENTLY ASKED QUESTIONS */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3.5">
            {SERVICE_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-xl bg-[#F4F8FF]/45 border border-[#DCE7F8] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer hover:bg-[#F4F8FF] transition-colors"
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
                    <div className="px-5 pb-4 pt-1 text-sm text-slate-600 leading-relaxed border-t border-[#DCE7F8]/70 bg-white">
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

      {/* SECTION 8 – CONTACT CTA */}
      <section className="bg-navy-hero text-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Looking for Reliable Technical Support?
          </h2>
          <p className="mt-4 text-base sm:text-lg text-blue-100/85 max-w-2xl mx-auto">
            Contact {SITE_CONFIG.displayName} for CCTV, Laptop and Computer
            Services.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-full border-2 border-white/80 bg-transparent px-7 py-2.5 text-sm font-semibold text-white hover:bg-white hover:text-[#061A3A] transition-colors whitespace-nowrap shrink-0"
            >
              Contact Us
            </Link>

            <Link
              to="/support"
              className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap shrink-0"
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
