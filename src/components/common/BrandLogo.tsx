import { isSafePublicUrl, useSiteData } from '../../context/SiteDataContext';
import { MEDIA_ASSETS } from '../../config/media';
import { SITE_CONFIG } from '../../config/siteConfig';

interface BrandLogoProps {
  variant?: 'dark-bg' | 'light-bg';
  showTagline?: boolean;
  className?: string;
}

export function BrandLogo({
  variant = 'dark-bg',
  showTagline = false,
  className = '',
}: BrandLogoProps) {
  const { business } = useSiteData();
  const textColor = variant === 'dark-bg' ? 'text-white' : 'text-[#061A3A]';
  const taglineColor = variant === 'dark-bg' ? 'text-blue-200/80' : 'text-slate-600';

  const activeLogoSrc =
    (business.logoUrl && isSafePublicUrl(business.logoUrl)
      ? business.logoUrl
      : null) || MEDIA_ASSETS.brandLogoSrc;

  const displayTitle = business.businessName || SITE_CONFIG.businessName;

  if (activeLogoSrc) {
    return (
      <span className={`inline-flex items-center whitespace-nowrap shrink-0 ${className}`}>
        <img
          src={activeLogoSrc}
          alt={`${displayTitle} logo`}
          referrerPolicy="no-referrer"
          className={`h-12 sm:h-14 w-auto object-contain shrink-0 ${
            variant === 'dark-bg'
              ? 'bg-white rounded-lg px-1.5 py-0.5 shadow-sm'
              : 'rounded-md'
          }`}
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="9"
          fill={variant === 'dark-bg' ? '#0C2854' : '#061A3A'}
          stroke="#087BFF"
          strokeWidth="1.5"
        />
        <path
          d="M11 25V11H19.5C22.2614 11 24.5 13.0147 24.5 15.5C24.5 17.9853 22.2614 20 19.5 20H14.5V25H11Z"
          fill="#FFFFFF"
        />
        <circle cx="24" cy="24" r="3.5" fill="#F20D20" />
        <path d="M14.5 14V17H19C19.8284 17 20.5 16.3284 20.5 15.5C20.5 14.6716 19.8284 14 19 14H14.5Z" fill="#087BFF" />
      </svg>

      <span className="flex flex-col leading-none">
        <span className={`font-display text-lg font-extrabold tracking-tight ${textColor}`}>
          {SITE_CONFIG.businessName}
        </span>
        {showTagline && (
          <span className={`mt-1 text-xs font-medium tracking-wide ${taglineColor}`}>
            {SITE_CONFIG.tagline}
          </span>
        )}
      </span>
    </span>
  );
}
