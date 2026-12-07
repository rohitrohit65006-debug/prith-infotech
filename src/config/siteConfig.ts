export interface NavItem {
  label: string;
  path: string;
}

export const SITE_CONFIG = {
  businessName: 'PRITH INFOTECH',
  displayName: 'Prith Infotech',
  tagline: 'Sale and Service',
  copyrightYear: 2026,
  navItems: [
    { label: 'Home', path: '/' },
    { label: 'About Us', path: '/about' },
    { label: 'Services', path: '/services' },
    { label: 'FAQ', path: '/faq' },
    { label: 'Contact', path: '/contact' },
  ] satisfies NavItem[],
  ctaNavItem: {
    label: 'Get Support',
    path: '/support',
  } satisfies NavItem,
} as const;
