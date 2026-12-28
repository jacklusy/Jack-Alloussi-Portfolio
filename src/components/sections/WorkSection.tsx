import Image from 'next/image';
import { ArrowRight, Code2, ExternalLink } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { getProjects } from '@/content';
import type { Project } from '@/content/schemas';
import type { Locale } from '@/i18n/config';
import { Link } from '@/i18n/navigation';
import { Section } from '@/components/layout/Section';
import { DirIcon } from '@/components/ui/DirIcon';
import { isUsableHref, renderContentText } from '@/lib/content-text';
import { cn } from '@/lib/utils';

/** Stand-in for confidential work, which has no screenshot to show. */
function LayerPanel({ technologies }: { technologies: string[] }) {
  const layers = [
    ['Web', ['React', 'Next.js']],
    ['API', ['NestJS', 'Express.js', 'Laravel']],
    ['Mobile', ['React Native', 'Expo']],
    ['Data', ['PostgreSQL', 'Redis']],
    ['Delivery', ['Docker', 'GCP']],
  ] as const;

  return (
    <dl dir="ltr" className="flex h-full flex-col justify-center gap-2 p-5 sm:p-8">
      {layers.map(([layer, names]) => (
        <div
          key={layer}
          className="flex items-center gap-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-4 py-2.5"
        >
          <dt className="font-mono-label w-20 shrink-0 text-[var(--color-brand-hover)]">{layer}</dt>
          <dd className="font-mono text-xs text-[var(--color-text-muted)]">
            {names.filter((name) => technologies.includes(name)).join(' · ')}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export async function WorkSection({ locale }: { locale: Locale }) {
  const [t, tDetail, projects] = await Promise.all([
    getTranslations({ locale, namespace: 'home' }),
    getTranslations({ locale, namespace: 'projectPage' }),
    getProjects(locale),
  ]);
  const featured = projects.filter((project: Project) => project.featured && project.highlight);

  return (
    <Section
      id="work"
      title={t('work.title')}
      description={t('work.lead')}
      headerAction={{ label: t('work.all', { count: projects.length }), href: '/projects' }}
    >
      <ul className="space-y-16 md:space-y-24">
        {featured.map((project, index) => {
          const { highlight, links } = project;
          if (!highlight) return null;
          const href = `/projects/${project.slug}`;

          return (
            <li key={project.slug} className="reveal grid items-center gap-7 lg:grid-cols-2 lg:gap-12">
              <Link
                href={href}
                tabIndex={-1}
                aria-hidden
                className={cn(
                  'group block overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)]',
                  index % 2 === 1 && 'lg:order-2',
                  project.thumbnail ? 'aspect-[16/11]' : 'min-h-72 lg:aspect-[16/11]',
                )}
              >
                {project.thumbnail ? (
                  <Image
                    src={project.thumbnail.image}
                    alt=""
                    placeholder="blur"
                    sizes="(min-width: 1024px) 560px, 100vw"
                    className="h-full w-full object-cover object-left-top transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                ) : (
                  <LayerPanel technologies={project.technologies} />
                )}
              </Link>

              <div>
                <h3 className="text-[length:var(--text-h3)] text-[var(--color-text)]">
                  <Link href={href} className="hover:text-[var(--color-brand-hover)]">
                    {renderContentText(project.title)}
                  </Link>
                </h3>
                <p className="mt-2 font-mono text-xs text-[var(--color-text-subtle)]">
                  <span className="block">{project.role}</span>
                  <span dir="ltr" className="mt-1 block rtl:text-right">
                    {project.technologies.slice(0, 4).join(' · ')}
                  </span>
                </p>
                <dl className="mt-5 space-y-3">
                  {(['problem', 'built', 'result'] as const).map((key) => (
                    <div key={key} className="grid gap-x-4 sm:grid-cols-[7.5rem_1fr]">
                      <dt className="font-mono-label pt-0.5 text-[var(--color-text-subtle)]">{t(`work.${key}`)}</dt>
                      <dd
                        className={cn(
                          'leading-relaxed',
                          key === 'result'
                            ? 'font-medium text-[var(--color-text)]'
                            : 'text-[var(--color-text-muted)]',
                        )}
                      >
                        {highlight[key]}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6 flex flex-wrap items-center gap-x-6">
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center gap-1.5 font-medium text-[var(--color-brand-hover)] hover:underline"
                  >
                    {t('work.caseStudy')}
                    <span className="sr-only">: {project.title}</span>
                    <DirIcon icon={ArrowRight} className="h-4 w-4" />
                  </Link>
                  {links.live && isUsableHref(links.live) ? (
                    <a
                      href={links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden />
                      {tDetail('visitLive')}
                      <span className="sr-only">: {project.title}</span>
                    </a>
                  ) : null}
                  {links.repo && isUsableHref(links.repo) ? (
                    <a
                      href={links.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    >
                      <Code2 className="h-4 w-4" aria-hidden />
                      GitHub
                      <span className="sr-only">: {project.title}</span>
                    </a>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
