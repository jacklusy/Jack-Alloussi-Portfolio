import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { photos } from '@/content/photos';
import type { Locale } from '@/i18n/config';
import { Container } from '@/components/layout/Container';
import { ButtonLink } from '@/components/ui/ButtonLink';

export async function AboutSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'home' });

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-16 md:py-24"
    >
      <Container className="grid items-center gap-10 md:grid-cols-[minmax(0,20rem)_1fr] md:gap-16">
        <div className="reveal overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)]">
          <Image
            src={photos.armsCrossed}
            alt={t('photos.about')}
            placeholder="blur"
            sizes="(min-width: 768px) 320px, 100vw"
            className="h-auto w-full"
          />
        </div>
        <div>
          <h2 id="about-title" className="text-[length:var(--text-h2)] tracking-tight text-[var(--color-text)]">
            {t('about.title')}
          </h2>
          <p className="mt-6 max-w-[48ch] text-[length:var(--text-lead)] leading-relaxed text-[var(--color-text-muted)]">
            {t('about.body')}
          </p>
          <ButtonLink href="/about" variant="secondary" className="mt-8">
            {t('about.cta')}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
