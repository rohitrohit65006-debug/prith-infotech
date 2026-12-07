import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Camera,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Laptop,
  Printer,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { PageMeta } from '../components/common/PageMeta';
import { SITE_CONFIG } from '../config/siteConfig';
import { useSiteData } from '../context/SiteDataContext';
import type { FaqCategoryId } from '../types/cms';

type FaqFilterId = 'all' | FaqCategoryId;

interface FaqItem {
  id: string;
  number: string;
  question: string;
  answer: string;
}

interface FaqSection {
  id: FaqCategoryId;
  heading: string;
  icon: typeof Camera;
  items: FaqItem[];
}

const SECTION_META: {
  id: FaqCategoryId;
  defaultHeading: string;
  icon: typeof Camera;
}[] = [
  {
    id: 'cctv-installation',
    defaultHeading: 'CCTV Installation Questions',
    icon: Camera,
  },
  {
    id: 'cctv-repairing',
    defaultHeading: 'CCTV Repairing Questions',
    icon: Wrench,
  },
  {
    id: 'laptop-computer',
    defaultHeading: 'Laptop & Computer Repairing Questions',
    icon: Laptop,
  },
  {
    id: 'printer-xerox',
    defaultHeading: 'Printer & Printing Questions',
    icon: Printer,
  },
  {
    id: 'general',
    defaultHeading: 'General Questions',
    icon: HelpCircle,
  },
];

const CATEGORY_TABS: { id: FaqFilterId; label: string }[] = [
  { id: 'all', label: 'All Questions' },
  { id: 'cctv-installation', label: 'CCTV Installation' },
  { id: 'cctv-repairing', label: 'CCTV Repairing' },
  { id: 'laptop-computer', label: 'Laptop & Computer' },
  { id: 'printer-xerox', label: 'Printer & Xerox' },
  { id: 'general', label: 'General' },
];

export function FaqPage() {
  const { faqs, seo } = useSiteData();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FaqFilterId>('all');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const groupedSections = useMemo<FaqSection[]>(() => {
    let counter = 1;
    return SECTION_META.map((meta) => {
      const categoryFaqs = faqs
        .filter((item) => item.categoryId === meta.id)
        .sort((a, b) => a.displayOrder - b.displayOrder);

      const heading =
        categoryFaqs[0]?.categoryHeading?.trim() || meta.defaultHeading;

      const items: FaqItem[] = categoryFaqs.map((item) => ({
        id: item.id,
        number: `Q${counter++}`,
        question: item.question,
        answer: item.answer,
      }));

      return {
        id: meta.id,
        heading,
        icon: meta.icon,
        items,
      };
    }).filter((section) => section.items.length > 0);
  }, [faqs]);

  const firstFaqId = groupedSections[0]?.items[0]?.id ?? '';

  const visibleSections = useMemo(() => {
    return groupedSections
      .filter(
        (section) => activeCategory === 'all' || section.id === activeCategory,
      )
      .map((section) => {
        const filteredItems = normalizedQuery
          ? section.items.filter(
              (item) =>
                item.question.toLowerCase().includes(normalizedQuery) ||
                item.answer.toLowerCase().includes(normalizedQuery) ||
                section.heading.toLowerCase().includes(normalizedQuery),
            )
          : section.items;

        return {
          ...section,
          items: filteredItems,
        };
      })
      .filter((section) => section.items.length > 0);
  }, [groupedSections, activeCategory, normalizedQuery]);

  const toggleItem = (id: string) => {
    setOpenIds((prev) => {
      const currentlyOpen =
        id in prev ? Boolean(prev[id]) : id === firstFaqId;
      return {
        ...prev,
        [id]: !currentlyOpen,
      };
    });
  };

  return (
    <>
      <PageMeta
        title={seo.faqTitle}
        description={seo.faqDescription}
      />

      {/* SECTION 1 – FAQ HERO BANNER */}
      <section className="bg-navy-hero text-white border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-medium text-blue-200/80 mb-5"
          >
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-blue-300/60" aria-hidden="true" />
            <span className="text-white">FAQ</span>
          </nav>

          <p className="text-sm sm:text-base font-semibold text-[#3B99FF] mb-2">
            Find Answers to Your Questions About Our Services
          </p>

          <h1 className="font-display text-[clamp(2.15rem,4vw,3.4rem)] font-extrabold leading-[1.1] tracking-tight text-white [text-wrap:balance] max-w-3xl">
            Frequently Asked Questions
          </h1>

          <p className="mt-4 text-base sm:text-lg leading-relaxed text-blue-100/85 max-w-2xl">
            We are here to help you understand our CCTV, Laptop, Computer and
            Printing Services.
          </p>
        </div>
      </section>

      {/* SECTION 2 – FAQ SEARCH & CATEGORY FILTER */}
      <section className="bg-white border-b border-[#DCE7F8] py-8">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#087BFF]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your question here..."
              aria-label="Search frequently asked questions"
              className="w-full rounded-xl border border-[#DCE7F8] bg-[#F4F8FF]/60 pl-12 pr-11 py-3.5 text-sm sm:text-base text-[#061A3A] placeholder:text-slate-400 focus:border-[#087BFF] focus:bg-white focus:outline-none shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-[#DCE7F8]/50 hover:text-[#061A3A] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="FAQ categories"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#061A3A] text-white shadow-xs'
                      : 'bg-[#F4F8FF] text-[#061A3A] hover:bg-[#DCE7F8]/70'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTIONS 3–7 – CATEGORIZED FAQ ACCORDIONS */}
      <section className="bg-[#F4F8FF] py-14 sm:py-18 border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-12">
          {visibleSections.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#DCE7F8] p-10 text-center space-y-4 shadow-xs">
              <p className="font-display text-lg font-bold text-[#061A3A]">
                No matching questions found
              </p>
              <p className="text-sm text-slate-600">
                Try another keyword or clear your search filter to view all FAQs.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white btn-blue-glow cursor-pointer"
              >
                Show All FAQs
              </button>
            </div>
          ) : (
            visibleSections.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.id} className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#061A3A] text-white shadow-xs shrink-0">
                      <Icon className="h-5 w-5 text-[#3B99FF]" aria-hidden="true" />
                    </span>
                    <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#061A3A]">
                      {section.heading}
                    </h2>
                  </div>

                  <div className="space-y-3">
                    {section.items.map((item) => {
                      const isOpen =
                        item.id in openIds
                          ? Boolean(openIds[item.id])
                          : item.id === firstFaqId;
                      return (
                        <div
                          key={item.id}
                          className="rounded-xl bg-white border border-[#DCE7F8] overflow-hidden shadow-xs transition-colors hover:border-[#087BFF]/45"
                        >
                          <button
                            type="button"
                            onClick={() => toggleItem(item.id)}
                            aria-expanded={isOpen}
                            aria-controls={`faq-panel-${item.id}`}
                            className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 text-left cursor-pointer hover:bg-[#F4F8FF]/50 transition-colors"
                          >
                            <div className="flex items-start sm:items-center gap-3">
                              <span className="text-xs font-bold text-[#087BFF] tabular-nums shrink-0 mt-0.5 sm:mt-0">
                                {item.number}.
                              </span>
                              <h3 className="font-display text-base sm:text-lg font-bold text-[#061A3A]">
                                {item.question}
                              </h3>
                            </div>
                            <ChevronDown
                              className={`h-5 w-5 text-[#087BFF] shrink-0 transition-transform duration-200 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {isOpen && (
                              <motion.div
                                id={`faq-panel-${item.id}`}
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.16, ease: 'easeOut' }}
                                className="px-5 sm:px-6 pb-5 pt-2 text-sm sm:text-base leading-relaxed text-slate-600 border-t border-[#DCE7F8]/70 bg-[#F4F8FF]/25"
                              >
                                {item.answer}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* SECTION 8 – STILL HAVE QUESTIONS? */}
      <section className="bg-navy-hero text-white py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Still Have Questions?
          </h2>
          <p className="mt-4 text-base sm:text-lg text-blue-100/85 max-w-xl mx-auto">
            Contact {SITE_CONFIG.displayName}. We will be happy to assist you.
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
