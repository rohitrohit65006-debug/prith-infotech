import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Save } from 'lucide-react';
import { saveSeoSettings } from '../../lib/adminService';
import { extractReadableError } from '../../lib/firestoreErrors';
import type { SeoSettingsData } from '../../types/cms';

interface SeoSettingsFormProps {
  current: SeoSettingsData;
  onToast: (type: 'success' | 'error', message: string) => void;
}

const SEO_PAGE_FIELDS: {
  pageLabel: string;
  route: string;
  titleKey: keyof SeoSettingsData;
  descKey: keyof SeoSettingsData;
}[] = [
  {
    pageLabel: 'Home Page',
    route: '/',
    titleKey: 'homeTitle',
    descKey: 'homeDescription',
  },
  {
    pageLabel: 'About Us Page',
    route: '/about',
    titleKey: 'aboutTitle',
    descKey: 'aboutDescription',
  },
  {
    pageLabel: 'Services Page',
    route: '/services',
    titleKey: 'servicesTitle',
    descKey: 'servicesDescription',
  },
  {
    pageLabel: 'FAQ Page',
    route: '/faq',
    titleKey: 'faqTitle',
    descKey: 'faqDescription',
  },
  {
    pageLabel: 'Contact Page',
    route: '/contact',
    titleKey: 'contactTitle',
    descKey: 'contactDescription',
  },
  {
    pageLabel: 'Get Support Page',
    route: '/support',
    titleKey: 'supportTitle',
    descKey: 'supportDescription',
  },
];

export function SeoSettingsForm({ current, onToast }: SeoSettingsFormProps) {
  const [form, setForm] = useState<SeoSettingsData>(current);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(current);
  }, [current]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSeoSettings(form);
      onToast(
        'success',
        'SEO metadata saved and applied across all 6 website pages.',
      );
    } catch (err) {
      onToast(
        'error',
        extractReadableError(err, 'Unable to save SEO settings.'),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-[#DCE7F8] p-6 sm:p-8 shadow-xs space-y-6 max-w-4xl"
    >
      <div>
        <h2 className="font-display text-lg font-bold text-[#061A3A]">
          Search Engine Optimization (SEO) Settings
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Customize browser page titles and meta descriptions for every public
          page.
        </p>
      </div>

      <div className="space-y-6">
        {SEO_PAGE_FIELDS.map((field) => (
          <div
            key={field.route}
            className="rounded-xl border border-[#DCE7F8] bg-[#F4F8FF]/45 p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[#061A3A]">
                {field.pageLabel}
              </h3>
              <span className="rounded-md bg-white border border-[#DCE7F8] px-2 py-0.5 text-[11px] font-mono text-[#087BFF]">
                {field.route}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#061A3A] mb-1">
                Meta Title
              </label>
              <input
                type="text"
                value={form[field.titleKey]}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    [field.titleKey]: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-[#DCE7F8] bg-white px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#061A3A] mb-1">
                Meta Description
              </label>
              <textarea
                rows={2}
                value={form[field.descKey]}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    [field.descKey]: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-[#DCE7F8] bg-white px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 border-t border-[#DCE7F8] flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white btn-red-gradient cursor-pointer disabled:opacity-70"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Save SEO Settings</span>
        </button>
      </div>
    </form>
  );
}
