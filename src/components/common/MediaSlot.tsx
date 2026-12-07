import { useEffect, useState } from 'react';
import { Camera, ImagePlus, ShieldCheck } from 'lucide-react';
import { MEDIA_ASSETS } from '../../config/media';
import { SITE_CONFIG } from '../../config/siteConfig';

interface ServiceMediaProps {
  src?: string;
  alt: string;
  aspectClass?: string;
  className?: string;
}

export function ServiceMedia({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
}: ServiceMediaProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        className={`${aspectClass} ${className} flex flex-col items-center justify-center bg-[#F4F8FF] border-b border-[#DCE7F8] p-6 text-center`}
      >
        <ShieldCheck className="h-9 w-9 text-[#087BFF] mb-2" aria-hidden="true" />
        <p className="text-sm font-semibold text-[#061A3A]">{alt}</p>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} ${className} overflow-hidden bg-[#061A3A]/5`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}

interface ShopImageSlotProps {
  variant?: 'hero' | 'section';
  caption?: string;
  className?: string;
}

export function ShopImageSlot({
  variant = 'section',
  caption = 'Reserved for your official Prith Infotech shop photograph',
  className = '',
}: ShopImageSlotProps) {
  const [hasError, setHasError] = useState(false);
  const shopPhoto = MEDIA_ASSETS.shopPhotoSrc;

  if (shopPhoto && !hasError) {
    return (
      <div
        className={`relative overflow-hidden rounded-xl border border-[#087BFF]/30 blue-glow-frame ${className}`}
      >
        <img
          src={shopPhoto}
          alt={`${SITE_CONFIG.displayName} shop storefront`}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const isHero = variant === 'hero';

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-xl p-6 sm:p-8 ${
        isHero
          ? 'bg-[#0C2854]/80 border border-[#087BFF]/35 text-white blue-glow-frame min-h-[280px] lg:min-h-[340px]'
          : 'bg-white border border-[#DCE7F8] text-[#061A3A] shadow-sm min-h-[260px]'
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-4">
        <div
          className={`inline-flex h-11 w-11 items-center justify-center rounded-lg ${
            isHero ? 'bg-[#087BFF]/20 text-[#3B99FF]' : 'bg-[#F4F8FF] text-[#087BFF]'
          }`}
        >
          <Camera className="h-5 w-5" aria-hidden="true" />
        </div>
        <span
          className={`text-xs font-medium ${
            isHero ? 'text-blue-200/80' : 'text-slate-500'
          }`}
        >
          Authentic Shop Media Slot
        </span>
      </div>

      <div className="my-6">
        <h3
          className={`font-display text-lg font-bold tracking-tight ${
            isHero ? 'text-white' : 'text-[#061A3A]'
          }`}
        >
          {SITE_CONFIG.businessName} Storefront
        </h3>
        <p
          className={`mt-2 text-sm leading-relaxed max-w-md ${
            isHero ? 'text-blue-100/80' : 'text-slate-600'
          }`}
        >
          {caption}
        </p>
      </div>

      <div
        className={`flex items-center gap-2.5 pt-4 border-t text-xs ${
          isHero
            ? 'border-white/10 text-blue-200/85'
            : 'border-[#DCE7F8] text-slate-500'
        }`}
      >
        <ImagePlus className="h-4 w-4 shrink-0 text-[#087BFF]" aria-hidden="true" />
        <span>
          Upload your shop photo and assign <code className="font-mono">shopPhotoSrc</code> in{' '}
          <code className="font-mono">src/config/media.ts</code>
        </span>
      </div>
    </div>
  );
}
