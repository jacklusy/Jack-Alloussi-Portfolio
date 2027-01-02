/**
 * Navigation structure. Labels are translated: look them up with
 * `t(`nav.${item.key}`)` from the `nav` messages.
 */
import type { Locale } from '@/i18n/config';

export type NavKey = 'home' | 'about' | 'projects' | 'experience' | 'services' | 'contact';

export type NavItem = {
  key: NavKey;
  /** Locale-neutral path; the i18n `Link` adds the language prefix. */
  href: string;
  /** Languages that show the link. Left out: all of them. */
  locales?: readonly Locale[];
};

/**
 * The services page is for business owners in Jordan and nearby, so only the
 * Arabic and English sites link to it and offer it to search engines.
 */
export const servicesLocales: readonly Locale[] = ['en', 'ar'];

export const mainNav: NavItem[] = [
  { key: 'about', href: '/about' },
  { key: 'projects', href: '/projects' },
  { key: 'experience', href: '/experience' },
  { key: 'services', href: '/services', locales: servicesLocales },
  { key: 'contact', href: '/contact' },
];

export const footerNav: NavItem[] = [...mainNav, { key: 'home', href: '/' }];

export const navFor = (items: NavItem[], locale: Locale) =>
  items.filter((item) => !item.locales || item.locales.includes(locale));
