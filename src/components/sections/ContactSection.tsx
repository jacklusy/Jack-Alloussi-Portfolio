import { getTranslations } from 'next-intl/server';
import { getProfile } from '@/content';
import type { Locale } from '@/i18n/config';
import { Container } from '@/components/layout/Container';
import { buttonVariants } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { EmailLink } from '@/components/ui/EmailLink';
import { isUsableHref } from '@/lib/content-text';

export async function ContactSection({ locale }: { locale: Locale }) {
  const [t, profile] = await Promise.all([
    getTranslations({ locale, namespace: 'home' }),
    getProfile(locale),
  ]);

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-[var(--color-border)] py-20 md:py-28">
      <Container>
        <h2
          id="contact-title"
          className="max-w-[20ch] font-[family-name:var(--font-syne)] text-[length:clamp(2rem,4.5vw,3.25rem)] leading-tight font-bold tracking-tight text-[var(--color-text)] text-balance"
        >
          {t('contact.title')}
        </h2>
        <p className="mt-5 max-w-[52ch] text-[length:var(--text-lead)] leading-relaxed text-[var(--color-text-muted)]">
          {t('contact.body')}
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <EmailLink email={profile.email} className={buttonVariants({ variant: 'primary', size: 'lg' })} />
          {profile.socials
            .filter((social) => social.external && isUsableHref(social.href))
            .map((social) => (
              <ButtonLink key={social.id} href={social.href} variant="secondary" size="lg" external>
                {social.label}
              </ButtonLink>
            ))}
          <ButtonLink href={profile.cv.href} variant="secondary" size="lg" download={profile.cv.filename}>
            {profile.cv.label}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
