import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  AppWindow,
  CalendarCheck,
  Globe,
  LayoutDashboard,
  Smartphone,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Container } from '@/components/layout/Container';
import { ScrollTopButton, WhatsAppButton } from '@/components/layout/FloatingButtons';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { buttonVariants } from '@/components/ui/Button';
import { EmailLink } from '@/components/ui/EmailLink';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { profileStructure } from '@/content/profile';
import { hayyak } from '@/content/projects/hayyak';
import { raddad } from '@/content/projects/raddad';
import { rawaq } from '@/content/projects/rawaq';
import { servicesLocales } from '@/config/navigation';
import { routing } from '@/i18n/routing';
import { localizedAlternates, pageMetadata } from '@/lib/seo';

/**
 * Freelance services for small businesses. It stands alone on purpose: no
 * portfolio header, footer, chat or structured data, which are all written for
 * recruiters. The Arabic and English versions are listed in search engines and
 * linked from the portfolio menu; the others are not.
 */

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/services'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  const metadata = pageMetadata({
    locale,
    path: '/services',
    title: t('pages.services.title'),
    description: t('pages.services.description'),
  });
  const image = (kind: 'opengraph-image' | 'twitter-image') => [
    { url: `/${locale}/services/${kind}`, width: 1200, height: 630 },
  ];
  return {
    ...metadata,
    keywords: null,
    alternates: localizedAlternates(locale, '/services', servicesLocales),
    ...(servicesLocales.includes(locale) ? {} : { robots: { index: false, follow: false } }),
    openGraph: { ...metadata.openGraph, images: image('opengraph-image') },
    twitter: { ...metadata.twitter, images: image('twitter-image') },
  };
}

/** Same order as `servicesPage.services` in the messages. */
const SERVICE_ICONS: LucideIcon[] = [
  Globe,
  CalendarCheck,
  LayoutDashboard,
  AppWindow,
  Smartphone,
  Wrench,
];

type Item = { title: string; body: string };
type Question = { q: string; a: string };
type Price = Item & { price: string };

/** Starting prices are hidden for now. Set to true to show them and their menu link again. */
const SHOW_PRICES: boolean = false;

const SECTIONS = (['services', 'work', 'prices', 'contact'] as const).filter(
  (section) => SHOW_PRICES || section !== 'prices',
);

const DEMOS = [
  { key: 'hayyak', project: hayyak },
  { key: 'rawaq', project: rawaq },
  { key: 'raddad', project: raddad },
] as const;

export default async function ServicesPage({ params }: PageProps<'/[locale]/services'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'servicesPage' });
  const tFloating = await getTranslations({ locale, namespace: 'floating' });
  const services = t.raw('services') as Item[];
  const steps = t.raw('steps') as Item[];
  const prices = t.raw('prices') as Price[];
  const about = t.raw('about') as string[];
  const faq = t.raw('faq') as Question[];
  const { name, email, phone, portrait } = profileStructure;
  const whatsapp = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(t('whatsappText'))}`;
  const mailto = `mailto:${email}?subject=${encodeURIComponent(t('mailSubject'))}`;

  return (
    <div id="top" className="flex flex-1 flex-col">
      <header className="sticky top-0 z-[var(--z-header)] border-b border-[var(--color-border)] bg-[var(--color-bg)] pt-[env(safe-area-inset-top)]">
        <Container className="flex h-[var(--header-height)] items-center justify-between gap-3">
          <a
            href="#top"
            className="inline-flex min-h-11 min-w-0 items-center text-[var(--color-text)]"
          >
            <Logo name={name} />
          </a>
          <nav className="hidden gap-4 md:flex" aria-label={t('nav.label')}>
            {SECTIONS.map((section) => (
              <a
                key={section}
                href={`#${section}`}
                className="inline-flex min-h-11 items-center text-sm text-[var(--color-text-muted)] hover:text-[var(--color-brand)]"
              >
                {t(`nav.${section}`)}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-sunken)] hover:text-[var(--color-text)]" />
          </div>
        </Container>
      </header>

      <main className="flex-1 overflow-x-clip">
        <Container className="py-[var(--section-y)]">
          <p className="font-mono-label text-[var(--color-brand-hover)]">{t('eyebrow')}</p>
          <h1 className="mt-3 max-w-[22ch] text-[length:var(--text-h1)] leading-tight tracking-tight text-balance">
            {t('title')}
          </h1>
          <p className="prose-width mt-6 text-[length:var(--text-body-lg)] leading-relaxed text-[var(--color-text-muted)]">
            {t('lead')}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: 'primary' })}
            >
              {t('whatsappCta')}
            </a>
            <a href={mailto} className={buttonVariants({ variant: 'secondary' })}>
              {t('emailCta')}
            </a>
            <a href="#work" className={buttonVariants({ variant: 'secondary' })}>
              {t('workCta')}
            </a>
          </div>

          <section id="work" className="mt-20 scroll-mt-24" aria-labelledby="work-title">
            <h2 id="work-title" className="text-[length:var(--text-h2)]">
              {t('workTitle')}
            </h2>
            <p className="mt-3 text-[var(--color-text-muted)]">{t('workLead')}</p>
            <p className="mt-1 text-sm text-[var(--color-text-subtle)]">{t('demoNote')}</p>
            <ul className="mt-8 grid gap-6 md:grid-cols-3">
              {DEMOS.map(({ key, project }) => (
                <li
                  key={key}
                  className="flex flex-col overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-raised)]"
                >
                  <Image
                    src={project.thumbnail.image}
                    alt={t(`work.${key}.imageAlt`)}
                    placeholder="blur"
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="aspect-[16/10] w-full border-b border-[var(--color-border)] object-cover object-top"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-mono-label text-[var(--color-brand-hover)]">
                      {t(`work.${key}.kind`)}
                    </p>
                    <h3 className="mt-2 text-[length:var(--text-body-lg)]" dir="auto">
                      {t(`work.${key}.name`)}
                    </h3>
                    <p className="mt-2 flex-1 leading-relaxed text-[var(--color-text-muted)]">
                      {t(`work.${key}.body`)}
                    </p>
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('tryDemoFor', { name: t(`work.${key}.name`) })}
                      className="mt-4 inline-flex min-h-11 items-center self-start text-[var(--color-brand)] underline underline-offset-4"
                    >
                      {t('tryDemo')}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section id="services" className="mt-20 scroll-mt-24" aria-labelledby="services-title">
            <h2 id="services-title" className="text-[length:var(--text-h2)]">
              {t('servicesTitle')}
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((item, index) => {
                const Icon = SERVICE_ICONS[index]!;
                return (
                  <li
                    key={item.title}
                    className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-6"
                  >
                    <Icon className="h-6 w-6 text-[var(--color-brand)]" aria-hidden />
                    <h3 className="mt-4 text-[length:var(--text-body-lg)]">{item.title}</h3>
                    <p className="mt-2 leading-relaxed text-[var(--color-text-muted)]">
                      {item.body}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>

          {SHOW_PRICES && (
            <section id="prices" className="mt-20 scroll-mt-24" aria-labelledby="prices-title">
              <h2 id="prices-title" className="text-[length:var(--text-h2)]">
                {t('pricesTitle')}
              </h2>
              <p className="prose-width mt-3 text-[var(--color-text-muted)]">{t('pricesLead')}</p>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {prices.map((item) => (
                  <li
                    key={item.title}
                    className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-6"
                  >
                    <h3 className="text-[length:var(--text-body-lg)]">{item.title}</h3>
                    <p className="mt-2 text-[length:var(--text-body-lg)] font-semibold text-[var(--color-brand)]">
                      {item.price}
                    </p>
                    <p className="mt-2 leading-relaxed text-[var(--color-text-muted)]">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-20" aria-labelledby="steps-title">
            <h2 id="steps-title" className="text-[length:var(--text-h2)]">
              {t('stepsTitle')}
            </h2>
            <ol className="mt-8 grid gap-8 md:grid-cols-3">
              {steps.map((step) => (
                <li key={step.title} className="border-s-2 border-[var(--color-brand)] ps-5">
                  <h3 className="text-[length:var(--text-body-lg)]">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-[var(--color-text-muted)]">{step.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section
            className="mt-20 flex flex-col gap-8 sm:flex-row sm:items-center"
            aria-labelledby="about-title"
          >
            <Image
              src={portrait.src}
              alt={name}
              width={portrait.width}
              height={portrait.height}
              sizes="(min-width: 640px) 14rem, 10rem"
              className="w-40 shrink-0 rounded-[var(--radius-xl)] border border-[var(--color-border)] sm:w-56"
            />
            <div className="prose-width">
              <h2 id="about-title" className="text-[length:var(--text-h2)]">
                {t('aboutTitle')}
              </h2>
              {about.map((line) => (
                <p key={line} className="mt-3 leading-relaxed text-[var(--color-text-muted)]">
                  {line}
                </p>
              ))}
            </div>
          </section>

          <section className="mt-20" aria-labelledby="faq-title">
            <h2 id="faq-title" className="text-[length:var(--text-h2)]">
              {t('faqTitle')}
            </h2>
            <dl className="mt-8 grid gap-8 md:grid-cols-2">
              {faq.map((item) => (
                <div key={item.q}>
                  <dt className="text-[length:var(--text-body-lg)] font-semibold">{item.q}</dt>
                  <dd className="mt-2 leading-relaxed text-[var(--color-text-muted)]">{item.a}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            id="contact"
            className="mt-20 scroll-mt-24 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface-sunken)] p-6 sm:p-10"
            aria-labelledby="contact-title"
          >
            <h2 id="contact-title" className="text-[length:var(--text-h2)]">
              {t('contactTitle')}
            </h2>
            <p className="prose-width mt-3 text-[var(--color-text-muted)]">{t('contactBody')}</p>
            <dl className="mt-6 flex flex-col gap-4">
              <div>
                <dt className="font-mono-label text-[var(--color-text-subtle)]">
                  {t('whatsappLabel')}
                </dt>
                <dd>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-[var(--color-brand)]"
                  >
                    {t('whatsappCta')}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-mono-label text-[var(--color-text-subtle)]">
                  {t('emailLabel')}
                </dt>
                <dd>
                  <EmailLink
                    email={email}
                    className="inline-flex min-h-11 items-center break-all text-[var(--color-brand)]"
                  />
                </dd>
              </div>
              <div>
                <dt className="font-mono-label text-[var(--color-text-subtle)]">
                  {t('phoneLabel')}
                </dt>
                <dd>
                  <a
                    href={`tel:${phone.replaceAll(' ', '')}`}
                    dir="ltr"
                    className="inline-flex min-h-11 items-center text-[var(--color-brand)]"
                  >
                    {phone}
                  </a>
                </dd>
              </div>
            </dl>
          </section>
        </Container>
      </main>

      <div className="fixed end-4 bottom-4 z-30 flex items-center gap-3 sm:end-6 sm:bottom-6 print:hidden">
        <ScrollTopButton label={tFloating('backToTop')} />
        <WhatsAppButton href={whatsapp} label={tFloating('whatsapp')} />
      </div>

      <footer className="border-t border-[var(--color-border)] pt-10 pb-28">
        <Container className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-[var(--color-text-muted)]">
            {name} · {t('location')}
          </p>
          <LanguageSwitcher variant="segmented" className="w-full max-w-sm" />
        </Container>
      </footer>
    </div>
  );
}
