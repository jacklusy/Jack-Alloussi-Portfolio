import { getFormatter, getTranslations } from 'next-intl/server';
import { getContent } from '@/content';
import type { Locale } from '@/i18n/config';
import { Section } from '@/components/layout/Section';

export async function ExperiencePreviewSection({ locale }: { locale: Locale }) {
  const [t, tLabels, format, { experience }] = await Promise.all([
    getTranslations({ locale, namespace: 'home' }),
    getTranslations({ locale, namespace: 'labels' }),
    getFormatter({ locale }),
    getContent(locale),
  ]);
  const month = (value: string) =>
    value === 'present'
      ? tLabels('present')
      : format.dateTime(new Date(`${value}-01T00:00:00`), 'monthYear');

  return (
    <Section id="experience" title={t('path.title')} headerAction={{ label: t('path.cta'), href: '/experience' }}>
      <ol className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
        {experience.map((role) => (
          <li key={role.id} className="grid gap-x-8 gap-y-2 py-6 md:grid-cols-[14rem_1fr]">
            <p className="font-mono text-xs text-[var(--color-text-subtle)] md:pt-1.5">
              {tLabels('dateRange', { start: month(role.startDate), end: month(role.endDate) })}
            </p>
            <div>
              <h3 className="text-[length:var(--text-body-lg)] text-[var(--color-text)]">
                {role.title} · <bdi>{role.company}</bdi>
              </h3>
              <p className="mt-1.5 max-w-[var(--prose-max)] text-[var(--color-text-muted)]">{role.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
