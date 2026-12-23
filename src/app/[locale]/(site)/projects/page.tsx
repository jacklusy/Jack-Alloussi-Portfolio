import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getProjectCategories, getProjects, getTopTechnologies } from '@/content';
import { Container } from '@/components/layout/Container';
import { ProjectCard } from '@/components/features/projects/ProjectCard';
import { ProjectsBrowser } from '@/features/projects/ProjectsBrowser';
import { routing } from '@/i18n/routing';
import { projectListJsonLd } from '@/lib/schema';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps<'/[locale]/projects'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({
    locale,
    path: '/projects',
    title: t('pages.projects.title'),
    description: t('pages.projects.description'),
  });
}

export default async function ProjectsPage({ params }: PageProps<'/[locale]/projects'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [t, projects] = await Promise.all([
    getTranslations({ locale, namespace: 'projectsPage' }),
    getProjects(locale),
  ]);

  // Cards are rendered here, at build time; the browser only shows or hides them.
  const items = projects.map((project) => ({
    slug: project.slug,
    title: project.title,
    technologies: project.technologies,
    categories: project.categories,
    card: <ProjectCard project={project} variant="compact" />,
  }));

  return (
    <div className="relative py-[var(--section-y)]">
      <Container>
        <p className="font-mono-label text-[var(--color-brand)]">{t('eyebrow')}</p>
        <h1 className="mt-3 max-w-[18ch] text-[length:var(--text-h1)] tracking-[var(--tracking-display)] uppercase">
          {t('title')}
        </h1>
        <p className="mt-4 max-w-[var(--prose-max)] text-[length:var(--text-lead)] leading-relaxed text-[var(--color-text-muted)]">
          {t('description', { count: projects.length })}
        </p>

        <ProjectsBrowser
          items={items}
          categories={getProjectCategories()}
          topTechs={getTopTechnologies(8)}
          heading={t('title')}
          emptyText={t('empty')}
        />
      </Container>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectListJsonLd(locale, t('title'), projects)),
        }}
      />
    </div>
  );
}
