import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Clock, MapPin, Menu, Phone, X } from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { SITE_CONFIG } from '../../config/siteConfig';
import { BrandLogo } from '../common/BrandLogo';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { business } = useSiteData();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-50 w-full shadow-sm">
      {/* Dark Navy Top Information Strip */}
      <div className="bg-[#061A3A] text-white border-b border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4 text-xs">
          <p className="font-medium text-blue-100/90 whitespace-nowrap truncate">
            {business.businessName || SITE_CONFIG.businessName}{' '}
            <span className="text-[#3B99FF] mx-1.5">&middot;</span>{' '}
            {SITE_CONFIG.tagline}
          </p>

          <div className="hidden sm:flex items-center gap-5 text-blue-100/85">
            {business.phone.trim() && (
              <a
                href={`tel:${business.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 tabular-nums"
              >
                <Phone className="h-3.5 w-3.5 text-[#3B99FF]" aria-hidden="true" />
                <span>{business.phone}</span>
              </a>
            )}
            {business.openingHours.trim() && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                <Clock className="h-3.5 w-3.5 text-[#3B99FF]" aria-hidden="true" />
                <span>{business.openingHours}</span>
              </span>
            )}
            {business.address.trim() && (
              <Link
                to="/contact#find-our-shop"
                className="inline-flex items-center gap-1.5 whitespace-nowrap truncate max-w-sm hover:text-white transition-colors"
              >
                <MapPin className="h-3.5 w-3.5 text-[#3B99FF] shrink-0" aria-hidden="true" />
                <span className="truncate">{business.address}</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* White Main Navigation Bar */}
      <div className="bg-white border-b border-[#DCE7F8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-8">
            {/* Left: Prith Infotech Logo */}
            <Link
              to="/"
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087BFF] rounded-md"
              aria-label={`${SITE_CONFIG.displayName} Home`}
            >
              <BrandLogo variant="light-bg" />
            </Link>

            {/* Center: Single-line Primary Navigation */}
            <nav
              aria-label="Main navigation"
              className="hidden lg:flex items-center gap-7"
            >
              {SITE_CONFIG.navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `relative py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087BFF] ${
                      isActive
                        ? 'text-[#087BFF]'
                        : 'text-[#061A3A] hover:text-[#087BFF]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#087BFF]"
                        />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Right: Red Rounded Get Support Button + Mobile Hamburger */}
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to={SITE_CONFIG.ctaNavItem.path}
                className="hidden sm:inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#061A3A]"
              >
                {SITE_CONFIG.ctaNavItem.label}
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-lg border border-[#DCE7F8] bg-[#F4F8FF] text-[#061A3A] hover:border-[#087BFF] transition-colors focus-visible:outline-2 focus-visible:outline-[#087BFF] cursor-pointer"
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation-menu"
                aria-label={
                  mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
                }
              >
                {mobileOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Responsive Mobile Navigation Drawer */}
        {mobileOpen && (
          <div
            id="mobile-navigation-menu"
            className="lg:hidden border-t border-[#DCE7F8] bg-white px-4 py-5 sm:px-6"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {SITE_CONFIG.navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#F4F8FF] text-[#087BFF] border border-[#087BFF]/30'
                        : 'text-[#061A3A] hover:bg-[#F4F8FF]'
                    }`
                  }
                >
                  <span>{item.label}</span>
                </NavLink>
              ))}

              <div className="pt-3 mt-2 border-t border-[#DCE7F8]">
                <Link
                  to={SITE_CONFIG.ctaNavItem.path}
                  className="flex w-full items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-white btn-red-gradient whitespace-nowrap"
                >
                  {SITE_CONFIG.ctaNavItem.label}
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
