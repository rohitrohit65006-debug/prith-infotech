import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Loader2, Save, Upload } from 'lucide-react';
import { saveBusinessSettings } from '../../lib/adminService';
import { extractReadableError } from '../../lib/firestoreErrors';
import { uploadImageToStorage, validateImageFile } from '../../lib/storageUpload';
import type { BusinessSettingsData } from '../../types/cms';

interface BusinessSettingsFormProps {
  current: BusinessSettingsData;
  onToast: (type: 'success' | 'error', message: string) => void;
}

export function BusinessSettingsForm({
  current,
  onToast,
}: BusinessSettingsFormProps) {
  const [form, setForm] = useState<BusinessSettingsData>(current);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    setForm(current);
  }, [current]);

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validationError = validateImageFile(file, true);
    if (validationError) {
      onToast('error', validationError);
      e.target.value = '';
      return;
    }

    setUploadingLogo(true);
    try {
      const url = await uploadImageToStorage('branding', file);
      setForm((prev) => ({ ...prev, logoUrl: url }));
      onToast('success', 'Logo uploaded. Click Save Business Settings to apply.');
    } catch (err) {
      onToast('error', extractReadableError(err, 'Logo upload failed.'));
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.businessName.trim()) {
      onToast('error', 'Business name is required.');
      return;
    }

    setSaving(true);
    try {
      await saveBusinessSettings(form);
      onToast(
        'success',
        'Business settings saved and synced live across the website.',
      );
    } catch (err) {
      onToast(
        'error',
        extractReadableError(err, 'Unable to save business settings.'),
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
          Business Information &amp; WhatsApp Configuration
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Updates apply live to the Navbar, Footer, WhatsApp chat buttons, Home,
          Contact, and Support pages.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Business Name *
          </label>
          <input
            type="text"
            required
            value={form.businessName}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, businessName: e.target.value }))
            }
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Phone Number
          </label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, phone: e.target.value }))
            }
            placeholder="9905361747"
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            WhatsApp Number (Country Code + Digits)
          </label>
          <input
            type="text"
            value={form.whatsappNumber}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, whatsappNumber: e.target.value }))
            }
            placeholder="919905361747"
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            WhatsApp Display Number
          </label>
          <input
            type="text"
            value={form.whatsappDisplay}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, whatsappDisplay: e.target.value }))
            }
            placeholder="+91 99053 61747"
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Default WhatsApp Prefilled Message
          </label>
          <input
            type="text"
            value={form.whatsappDefaultMessage}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                whatsappDefaultMessage: e.target.value,
              }))
            }
            placeholder="How may I help you?"
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, email: e.target.value }))
            }
            placeholder="contact@prithinfotech.com"
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Opening Hours
          </label>
          <input
            type="text"
            value={form.openingHours}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, openingHours: e.target.value }))
            }
            placeholder="Mon – Sat: 9:30 AM – 8:00 PM"
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Shop Address
          </label>
          <input
            type="text"
            value={form.address}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, address: e.target.value }))
            }
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Landmark
          </label>
          <input
            type="text"
            value={form.landmark}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, landmark: e.target.value }))
            }
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Website URL (Optional)
          </label>
          <input
            type="url"
            value={form.websiteUrl}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, websiteUrl: e.target.value }))
            }
            placeholder="https://prithinfotech.com"
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Custom Logo (Upload or URL — blank uses default SVG logo)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.logoUrl}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, logoUrl: e.target.value }))
              }
              placeholder="Leave blank for built-in BrandLogo"
              className="flex-1 rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
            />
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#087BFF]/40 bg-[#F4F8FF] px-3 py-2 text-xs font-semibold text-[#061A3A] hover:border-[#087BFF] cursor-pointer shrink-0">
              {uploadingLogo ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-3.5 w-3.5 text-[#087BFF]" aria-hidden="true" />
              )}
              <span>Upload</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                onChange={handleLogoUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Business Description
          </label>
          <textarea
            rows={3}
            value={form.businessDescription}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                businessDescription: e.target.value,
              }))
            }
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Google Maps Embed URL
          </label>
          <input
            type="url"
            value={form.googleMapsEmbedUrl}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                googleMapsEmbedUrl: e.target.value,
              }))
            }
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Google Maps Directions URL
          </label>
          <input
            type="url"
            value={form.googleMapsDirectionsUrl}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                googleMapsDirectionsUrl: e.target.value,
              }))
            }
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#061A3A] mb-1.5">
            Google Maps Search URL
          </label>
          <input
            type="url"
            value={form.googleMapsSearchUrl}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                googleMapsSearchUrl: e.target.value,
              }))
            }
            className="w-full rounded-lg border border-[#DCE7F8] bg-[#F4F8FF]/50 px-3.5 py-2.5 text-sm text-[#061A3A] focus:border-[#087BFF] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="pt-2 border-t border-[#DCE7F8] flex justify-end">
        <button
          type="submit"
          disabled={saving || uploadingLogo}
          className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white btn-red-gradient cursor-pointer disabled:opacity-70"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Save Business Settings</span>
        </button>
      </div>
    </form>
  );
}
