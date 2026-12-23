import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { getProfile } from '@/content';
import { photos } from '@/content/photos';
import type { Locale } from '@/i18n/config';
import { Container } from '@/components/layout/Container';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { DirIcon } from '@/components/ui/DirIcon';
import { isUsableHref } from '@/lib/content-text';

type Fact = { value: string; label: string };

export async function HeroSection({ locale }: { locale: Locale }) {
  const [t, profile] = await Promise.all([
    getTranslations({ locale, namespace: 'home' }),
    getProfile(locale),
  ]);
  const facts = t.raw('facts') as Fact[];

  return (
    <section id="hero" aria-labelledby="hero-heading" className="relative overflow-hidden">
      <Container className="pt-10 pb-14 md:pt-16 lg:pb-20">
        <div className="grid items-center gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
          {/* First in the DOM so phones see a face with the name; on wide
              screens it moves to the second column. */}
          <div className="relative h-28 w-28 overflow-hidden rounded-full border border-[var(--color-border-strong)] bg-black lg:order-2 lg:h-auto lg:w-full lg:rounded-[var(--radius-xl)] lg:shadow-[var(--shadow-lg)]">
            <Image
              src={photos.portraitStudio}
              alt={t('photos.hero')}
              placeholder="blur"
              preload
              sizes="(min-width: 1024px) 400px, 112px"
              className="h-full w-full object-cover object-top lg:aspect-[4/5] lg:h-auto"
            />
          </div>

          <div>
            <h1 id="hero-heading" className="enter-rise text-[var(--color-text)]">
              <span className="font-mono-label block text-[var(--color-brand-hover)]">
                {profile.name} · {profile.role}
              </span>
              <span className="mt-4 block max-w-[18ch] font-[family-name:var(--font-syne)] text-[length:clamp(2.1rem,5.2vw,3.9rem)] leading-[1.08] font-bold tracking-tight text-balance">
                {t('headline')}
              </span>
            </h1>
            <p className="mt-6 max-w-[46ch] text-[length:var(--text-lead)] leading-relaxed text-[var(--color-text-muted)]">
              {t('lead')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href="#work" variant="primary" size="lg">
                {t('seeWork')}
                <DirIcon icon={ArrowRight} className="h-4 w-4" />
              </ButtonLink>
              <ButtonLink href="/contact" variant="secondary" size="lg">
                {t('getInTouch')}
              </ButtonLink>
            </div>

            <ul className="mt-5 flex flex-wrap items-center gap-x-6 text-sm">
              <li>
                <a
                  href={profile.cv.href}
                  download={profile.cv.filename}
                  className="inline-flex min-h-11 items-center text-[var(--color-text-muted)] underline underline-offset-4 hover:text-[var(--color-text)]"
                >
                  {profile.cv.label}
                </a>
              </li>
              {profile.socials
                .filter((social) => social.external && isUsableHref(social.href))
                .map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        <p className="mt-12 flex items-center gap-2.5 text-sm text-[var(--color-text)]">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--color-success)]" aria-hidden />
          {t('available')}
        </p>
        <dl className="mt-4 grid gap-y-4 border-t border-[var(--color-border)] pt-6 sm:grid-cols-3">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col-reverse">
              <dt className="mt-1 text-sm text-[var(--color-text-muted)]">{fact.label}</dt>
              <dd className="font-[family-name:var(--font-syne)] text-2xl font-bold text-[var(--color-text)]">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
