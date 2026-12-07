import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import {
  CONTACT_CONFIG,
  hasAnySocialLinks,
} from '../../config/contact';
import { useSiteData } from '../../context/SiteDataContext';
import { SITE_CONFIG } from '../../config/siteConfig';
import { BrandLogo } from '../common/BrandLogo';

export function Footer() {
  const showSocials = hasAnySocialLinks();
  const { business } = useSiteData();

  return (
    <footer className="bg-[#041229] text-white border-t border-[#087BFF]/25 relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#087BFF] to-transparent opacity-80"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Top Row: Logo Left, Navigation Center, Social Media Area Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          {/* Left: Business Logo */}
          <div className="lg:col-span-3 flex justify-center lg:justify-start">
            <Link to="/" className="inline-block">
              <BrandLogo variant="dark-bg" showTagline />
            </Link>
          </div>

          {/* Center: Navigation Links */}
          <nav
            aria-label="Footer navigation"
            className="lg:col-span-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-sm font-medium"
          >
            {SITE_CONFIG.navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="text-blue-100/80 hover:text-white transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to={SITE_CONFIG.ctaNavItem.path}
              className="text-[#FF5A67] hover:text-white font-semibold transition-colors whitespace-nowrap"
            >
              {SITE_CONFIG.ctaNavItem.label}
            </Link>
          </nav>

          {/* Right: Social Media Area (hidden until official links are provided) */}
          <div className="lg:col-span-3 flex items-center justify-center lg:justify-end gap-3">
            {showSocials ? (
              <div className="flex items-center gap-3 text-sm">
                {CONTACT_CONFIG.socialLinks.facebook && (
                  <a
                    href={CONTACT_CONFIG.socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-blue-100 hover:border-[#087BFF] hover:text-white transition-colors"
                  >
                    Facebook
                  </a>
                )}
                {CONTACT_CONFIG.socialLinks.instagram && (
                  <a
                    href={CONTACT_CONFIG.socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-blue-100 hover:border-[#087BFF] hover:text-white transition-colors"
                  >
                    Instagram
                  </a>
                )}
                {CONTACT_CONFIG.socialLinks.youtube && (
                  <a
                    href={CONTACT_CONFIG.socialLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-blue-100 hover:border-[#087BFF] hover:text-white transition-colors"
                  >
                    YouTube
                  </a>
                )}
              </div>
            ) : (
              <Link
                to="/support"
                className="inline-flex items-center justify-center rounded-full px-4 py-1.5 text-xs font-semibold text-white btn-red-gradient whitespace-nowrap"
              >
                Get Support
              </Link>
            )}
          </div>
        </div>

        {/* Shop Location Strip */}
        {business.address.trim() && (
          <div className="mt-7 pt-5 border-t border-white/10 flex items-center justify-center text-center">
            <a
              href={business.googleMapsSearchUrl || CONTACT_CONFIG.googleMapsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-blue-100/85 hover:text-white transition-colors"
            >
              <MapPin
                className="h-4 w-4 text-[#3B99FF] shrink-0"
                aria-hidden="true"
              />
              <span className="font-medium break-words">
                {business.address}
              </span>
              {business.landmark.trim() && (
                <span className="text-blue-200/65">
                  ({business.landmark})
                </span>
              )}
            </a>
          </div>
        )}

        {/* Bottom Copyright Row */}
        <div className="mt-5 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-blue-200/70">
          <p>
            &copy; {SITE_CONFIG.copyrightYear} {SITE_CONFIG.displayName}. All rights
            reserved.
          </p>
          <p>
            {business.businessName || SITE_CONFIG.businessName} &middot; {SITE_CONFIG.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
