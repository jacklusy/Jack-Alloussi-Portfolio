import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { getContent } from '@/content';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { photos } from '@/content/photos';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { PhotoMoments } from '@/components/sections/PhotoMoments';
import { routing } from '@/i18n/routing';
import { renderContentText } from '@/lib/content-text';
import { faqJsonLd, profilePageJsonLd } from '@/lib/schema';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[locale]/about'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/about',
    title: t('pages.about.title'),
    description: t('pages.about.description'),
  });
}

type Faq = { question: string; answer: string };

export default async function AboutPage({ params }: PageProps<'/[locale]/about'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [t, tLabels, tPhotos, tActions, format, { profile, education, certifications }] =
    await Promise.all([
      getTranslations({ locale, namespace: 'aboutPage' }),
      getTranslations({ locale, namespace: 'labels' }),
      getTranslations({ locale, namespace: 'home' }),
      getTranslations({ locale, namespace: 'actions' }),
      getFormatter({ locale }),
      getContent(locale),
    ]);
  const faqs = t.raw('faq') as Faq[];
  const principles = t.raw('principles') as { title: string; body: string }[];
  const month = (value: string) =>
    value === 'present'
      ? tLabels('present')
      : format.dateTime(new Date(`${value}-01T00:00:00`), 'monthYear');
  const spoken = profile.spokenLanguages.map((l) => `${l.language} (${l.level})`);

  return (
    <div className="py-[var(--section-y)]">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,24rem)] lg:gap-16">
          <div>
            <p className="font-mono-label text-[var(--color-brand-hover)]">{t('eyebrow')}</p>
            <h1 className="mt-3 max-w-[22ch] text-[length:var(--text-h1)] leading-tight tracking-tight text-balance">
              {t('title')}
            </h1>
            <div className="prose-width mt-8 space-y-5 text-[length:var(--text-body-lg)] leading-relaxed text-[var(--color-text-muted)]">
              {profile.bio.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
              <p className="text-sm">
                {t('spokenLanguages', { languages: format.list(spoken, { type: 'unit' }) })}
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/contact" variant="primary">
                {tActions('discussRole')}
              </ButtonLink>
              <ButtonLink href={profile.cv.href} variant="secondary" download={profile.cv.filename}>
                {profile.cv.label}
              </ButtonLink>
            </div>
          </div>
          <div className="self-start overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] shadow-[var(--shadow-lg)]">
            <Image
              src={photos.leaningOnChair}
              alt={profile.portrait.alt}
              placeholder="blur"
              preload
              sizes="(min-width: 1024px) 384px, 100vw"
              className="h-auto w-full"
            />
          </div>
        </div>

        <section className="mt-20" aria-labelledby="how-i-work">
          <h2 id="how-i-work" className="text-[length:var(--text-h2)]">
            {t('howIWork')}
          </h2>
          <ul className="mt-8 grid gap-8 md:grid-cols-3">
            {principles.map((item) => (
              <li key={item.title} className="border-s-2 border-[var(--color-brand)] ps-5">
                <h3 className="text-[length:var(--text-body-lg)]">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-[var(--color-text-muted)]">{item.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20" aria-labelledby="about-education">
          <h2 id="about-education" className="text-[length:var(--text-h2)]">
            {t('educationCertifications')}
          </h2>
          <div className="mt-8 grid gap-10 md:grid-cols-[minmax(0,18rem)_1fr]">
            <div className="self-start overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)]">
              <Image
                src={photos.graduation}
                alt={tPhotos('photos.graduation')}
                placeholder="blur"
                sizes="(min-width: 768px) 288px, 100vw"
                className="h-auto w-full"
              />
            </div>
            <ul className="divide-y divide-[var(--color-border)] self-start border-y border-[var(--color-border)]">
              {education.map((item) => (
                <li key={item.id} className="py-5">
                  <p className="font-mono text-xs text-[var(--color-text-subtle)]">
                    {tLabels('dateRange', { start: month(item.startDate), end: month(item.endDate) })}
                  </p>
                  <h3 className="mt-1.5 text-[length:var(--text-body-lg)]">
                    {[item.degree, item.field].filter(Boolean).join(' ')}
                  </h3>
                  <p className="text-[var(--color-text-muted)]">{item.institution}</p>
                  {item.note ? (
                    <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                      {renderContentText(item.note)}
                    </p>
                  ) : null}
                </li>
              ))}
              {certifications.map((cert) => (
                <li key={cert.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <p>
                    <span className="text-[var(--color-text)]">{cert.name}</span>
                    <span className="block text-sm text-[var(--color-text-muted)]">
                      {cert.issuer}
                    </span>
                  </p>
                  <Badge tone={cert.status === 'in-progress' ? 'muted' : 'brand'}>
                    {cert.status === 'in-progress' ? tLabels('inProgress') : tLabels('earned')}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
          <PhotoMoments />
        </section>

        <section id="faq" className="mt-20 scroll-mt-28" aria-labelledby="faq-title">
          <h2 id="faq-title" className="text-[length:var(--text-h2)] tracking-[var(--tracking-heading)]">
            {t('faqTitle')}
          </h2>
          <div className="mt-8 max-w-[var(--prose-max)] border-t border-[var(--color-border)]">
            {faqs.map((faq) => (
              <details key={faq.question} className="group border-b border-[var(--color-border)]">
                <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-3 font-medium text-[var(--color-text)]">
                  {faq.question}
                  <span aria-hidden className="text-[var(--color-brand-hover)] group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-5 leading-relaxed text-[var(--color-text-muted)]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </Container>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profilePageJsonLd(locale, `${t('eyebrow')} ${profile.name}`)),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(locale, faqs)) }}
      />
    </div>
  );
}
