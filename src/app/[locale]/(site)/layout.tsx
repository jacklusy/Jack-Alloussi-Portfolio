import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { Footer } from '@/components/layout/Footer';
import { ScrollTopButton, WhatsAppButton } from '@/components/layout/FloatingButtons';
import { Header } from '@/components/layout/Header';
import { ScrollProgress } from '@/components/motion/ScrollProgress';
import { getContent } from '@/content';
import { ChatLauncher } from '@/features/chat/ChatLauncher';
import { routing } from '@/i18n/routing';
import { siteJsonLd } from '@/lib/schema';

/** Namespaces that client components read. Server-only copy (page prose, FAQ, …) stays on the server. */
const CLIENT_NAMESPACES = [
  'nav',
  'actions',
  'theme',
  'language',
  'labels',
  'categories',
  'projectsFilter',
  'contactForm',
  'errorPage',
  'chat',
] as const;

/**
 * Header, footer, chat and structured data of the portfolio. They live here, not
 * in the locale layout, so that `/services` (for business clients) carries none
 * of the job-search content.
 */
export default async function PortfolioLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [messages, t, tMeta, content, tFloating] = await Promise.all([
    getMessages({ locale }),
    getTranslations({ locale, namespace: 'a11y' }),
    getTranslations({ locale, namespace: 'meta' }),
    getContent(locale),
    getTranslations({ locale, namespace: 'floating' }),
  ]);
  const { profile, experience } = content;
  const whatsapp = `https://wa.me/${profile.phone.replace(/\D/g, '')}?text=${encodeURIComponent(tFloating('whatsappText'))}`;

  const clientMessages = Object.fromEntries(
    CLIENT_NAMESPACES.filter((ns) => ns in messages).map((ns) => [ns, messages[ns]]),
  );

  return (
    <NextIntlClientProvider locale={locale} messages={clientMessages}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[100] focus:rounded-[var(--radius-md)] focus:bg-[var(--color-brand)] focus:px-4 focus:py-2 focus:text-[var(--color-on-accent)]"
      >
        {t('skipToContent')}
      </a>
      <ScrollProgress />
      <Header
        name={profile.name}
        cv={{ href: profile.cv.href, filename: profile.cv.filename }}
        socials={profile.socials.map(({ id, label, href, external }) => ({
          id,
          label,
          href,
          external,
        }))}
      />
      <main id="main-content" className="relative z-[2] flex-1 overflow-x-clip">
        <div className="relative z-10">{children}</div>
      </main>
      <Footer locale={locale} />
      <ChatLauncher>
        <ScrollTopButton label={tFloating('backToTop')} />
        <WhatsAppButton href={whatsapp} label={tFloating('whatsapp')} />
      </ChatLauncher>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            siteJsonLd({
              locale,
              profile,
              experience,
              title: tMeta('siteTitle'),
              description: tMeta('siteDescription'),
            }),
          ),
        }}
      />
    </NextIntlClientProvider>
  );
}
