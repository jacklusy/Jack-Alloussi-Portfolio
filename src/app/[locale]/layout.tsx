import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { siteConfig } from '@/config/site';
import { localeMeta, locales } from '@/i18n/config';
import { routing } from '@/i18n/routing';
import { openGraphLocales } from '@/lib/seo';
import { plexArabic, plexArabicLatin, plexMono, plexSans, syne } from '@/app/fonts';
import '@/styles/globals.css';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: t('siteTitle'),
      template: `%s · ${siteConfig.name}`,
    },
    description: t('siteDescription'),
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
    creator: siteConfig.author.name,
    keywords: t.raw('keywords') as string[],
    openGraph: {
      type: 'website',
      ...openGraphLocales(locale),
      title: t('siteTitle'),
      description: t('siteDescription'),
      siteName: siteConfig.name,
    },
    twitter: {
      card: 'summary_large_image',
      title: t('siteTitle'),
      description: t('siteDescription'),
    },
    verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : undefined,
    // Indexing is the default, so no `index, follow` here: it would contradict
    // the `noindex` Next.js adds to 404 pages.
    robots: {
      googleBot: {
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
  };
}

const themeInitScript = `
(function(){
  try {
    var stored = localStorage.getItem('theme');
    // Dark-first: default to dark when no stored preference
    var theme = stored || 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

/** What the language switcher, theme toggle and error page read. The portfolio layout adds its own. */
const CLIENT_NAMESPACES = ['nav', 'theme', 'language', 'errorPage'] as const;

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  // Opt the whole tree into static rendering for this locale.
  setRequestLocale(locale);

  const messages = await getMessages();

  const clientMessages = {
    ...Object.fromEntries(CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]])),
    // Only what the error page needs: the other labels are about hiring.
    actions: { tryAgain: messages.actions.tryAgain },
  };

  const { dir } = localeMeta[locale];

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${syne.variable} ${plexSans.variable} ${plexMono.variable} ${plexArabic.variable} ${plexArabicLatin.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col antialiased">
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
