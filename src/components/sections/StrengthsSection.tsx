import { getTranslations } from 'next-intl/server';
import { getProject } from '@/content';
import type { Locale } from '@/i18n/config';
import { Link } from '@/i18n/navigation';
import { Section } from '@/components/layout/Section';

/** Each strength is backed by a project and a short list of tools. Same order
 *  as `home.strengths.items` in the messages. */
const EVIDENCE = [
  { slug: 'stockwell', tech: 'TypeScript · NestJS · Laravel · PostgreSQL · Redis' },
  { slug: 'usns-student-app', tech: 'React Native · Expo · TypeScript' },
  { slug: 'pdf-nexus', tech: 'React · Next.js · Docker · GitHub Actions' },
];

export async function StrengthsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'home' });
  const items = t.raw('strengths.items') as { title: string; body: string }[];
  const proofs = await Promise.all(EVIDENCE.map(({ slug }) => getProject(locale, slug)));

  return (
    <Section id="strengths" title={t('strengths.title')} className="bg-[var(--color-surface)]">
      <ul className="grid gap-10 md:grid-cols-3">
        {items.map((item, index) => {
          const evidence = EVIDENCE[index];
          const project = proofs[index];
          return (
            <li key={item.title} className="flex flex-col border-s-2 border-[var(--color-brand)] ps-5">
              <h3 className="text-[length:var(--text-body-lg)] text-[var(--color-text)]">{item.title}</h3>
              <p className="mt-3 leading-relaxed text-[var(--color-text-muted)]">{item.body}</p>
              <p dir="ltr" className="mt-4 font-mono text-xs text-[var(--color-text-subtle)] rtl:text-right">
                {evidence?.tech}
              </p>
              {project ? (
                <Link
                  href={`/projects/${project.slug}`}
                  className="mt-auto inline-flex min-h-11 items-end pt-3 text-sm text-[var(--color-brand-hover)] hover:underline"
                >
                  {t('strengths.proof')} {project.title.split(' — ')[0]}
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
