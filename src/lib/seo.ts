import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { defaultLocale, localeMeta, locales, type Locale } from '@/i18n/config';

/** `/de` for home, `/de/projects` for a sub-page. `path` is language-neutral and starts with `/` (or is empty). */
export function localizedPath(locale: Locale, path = ''): string {
  return `/${locale}${path === '/' ? '' : path}`;
}

/**
 * Canonical + hreflang alternates for one page. Every language version points
 * at every other one (and `x-default` at English), which is what tells search
 * engines these URLs are translations of each other and not duplicates.
 */
export function localizedAlternates(
  locale: Locale,
  path = '',
  languages: readonly Locale[] = locales,
): NonNullable<Metadata['alternates']> {
  return {
    canonical: localizedPath(locale, path),
    languages: {
      ...Object.fromEntries(languages.map((l) => [l, localizedPath(l, path)])),
      'x-default': localizedPath(defaultLocale, path),
    },
  };
}

export function openGraphLocales(locale: Locale) {
  return {
    locale: localeMeta[locale].ogLocale,
    alternateLocale: locales.filter((l) => l !== locale).map((l) => localeMeta[l].ogLocale),
  };
}

/** Search engines cut snippets at about this length. */
const DESCRIPTION_LIMIT = 160;
/** Longest `<title>` that still keeps the ` · Jack Alloussi` suffix. */
const TITLE_LIMIT = 65;

/** Shortens copy for a meta description at a word boundary. On-page text is untouched. */
export function metaDescription(text: string): string {
  if (text.length <= DESCRIPTION_LIMIT) return text;
  const cut = text.slice(0, DESCRIPTION_LIMIT - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.\u060C\u061B\u2014\u2013-]+$/u, '')}\u2026`;
}

type PageMetadataInput = {
  locale: Locale;
  /** Language-neutral path: `''` for home, `/projects`, … */
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'article';
  /** Use `title` as is, without the site-name suffix. */
  absoluteTitle?: boolean;
};

/**
 * Complete metadata for one page. Next.js replaces (does not deep-merge)
 * `openGraph` and `twitter` between segments, so every page has to state its
 * own URL *and* social image, or it inherits the home page's URL or ends up
 * with no image at all.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  type = 'website',
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} \u00b7 ${siteConfig.name}`;
  const socialTitle = absoluteTitle ? title : `${title} \u2014 ${siteConfig.name}`;
  const summary = metaDescription(description);
  const image = (kind: 'opengraph-image' | 'twitter-image') => ({
    url: `/${locale}/${kind}`,
    width: 1200,
    height: 630,
    alt: siteConfig.name,
  });

  return {
    title: { absolute: fullTitle.length > TITLE_LIMIT ? title : fullTitle },
    description: summary,
    alternates: localizedAlternates(locale, path),
    openGraph: {
      type,
      ...openGraphLocales(locale),
      siteName: siteConfig.name,
      url: localizedPath(locale, path),
      title: socialTitle,
      description: summary,
      images: [image('opengraph-image')],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: summary,
      images: [image('twitter-image')],
    },
  };
}
