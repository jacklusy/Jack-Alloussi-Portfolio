import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import Image from 'next/image';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Code2, ExternalLink } from 'lucide-react';
import { getAllProjectSlugs, getProject, getProjects } from '@/content';
import { EmailText } from '@/components/ui/EmailLink';
import { Container } from '@/components/layout/Container';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Card } from '@/components/ui/Card';
import { ProjectCover } from '@/components/features/projects/ProjectCover';
import { routing } from '@/i18n/routing';
import { isUsableHref, renderContentText } from '@/lib/content-text';
import { breadcrumbJsonLd, projectJsonLd } from '@/lib/schema';
import { cn } from '@/lib/utils';
import { pageMetadata } from '@/lib/seo';

type ProjectPageProps = PageProps<'/[locale]/projects/[slug]'>;

export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const [t, project] = await Promise.all([
    getTranslations({ locale, namespace: 'meta' }),
    getProject(locale, slug),
  ]);
  if (!project) return { title: t('pages.projectNotFound') };

  const title = project.title.replace(/\{\{NEEDS_INPUT:[^}]+\}\}/g, '').trim() || t('pages.projectFallback');
  return {
    ...pageMetadata({
      locale,
      path: `/projects/${slug}`,
      type: 'article',
      title,
      description: project.seoDescription,
    }),
    keywords: project.technologies,
  };
}

const TOC = [
  ['problem', '01', 'problem'],
  ['approach', '02', 'approach'],
  ['decisions', '03', 'decisions'],
  ['outcomes', '04', 'outcome'],
  ['interface', '05', 'interface'],
  ['retrospective', '06', 'retrospective'],
] as const;

function Disclosure({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <details className={cn('group border-b border-[var(--color-border)]', className)}>
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-3 font-medium text-[var(--color-text)]">
        {title}
        <span aria-hidden className="text-[var(--color-brand-hover)] group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="prose-width pb-5 text-sm leading-relaxed">{children}</div>
    </details>
  );
}

function SectionHeading({ index, title, id }: { index: string; title: string; id: string }) {
  return (
    <h2
      id={`${id}-heading`}
      className="flex items-baseline gap-4 text-[length:var(--text-h2)] tracking-[var(--tracking-heading)] text-[var(--color-text)]"
    >
      <span
        className="font-mono text-[0.75em] font-normal text-[var(--color-brand)] tabular-nums"
        aria-hidden
      >
        {index}
      </span>
      <span>{title}</span>
    </h2>
  );
}

export default async function ProjectDetailPage({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [t, tNav, tCats, project, projects] = await Promise.all([
    getTranslations({ locale, namespace: 'projectPage' }),
    getTranslations({ locale, namespace: 'nav' }),
    getTranslations({ locale, namespace: 'categories' }),
    getProject(locale, slug),
    getProjects(locale),
  ]);
  const tStatus = await getTranslations({ locale, namespace: 'labels.status' });
  const tWork = await getTranslations({ locale, namespace: 'home' });
  if (!project) notFound();

  const index = projects.findIndex((item) => item.slug === slug);
  const prev = index > 0 ? projects[index - 1] : undefined;
  const next = index >= 0 && index < projects.length - 1 ? projects[index + 1] : undefined;
  // Closest case studies by shared discipline and stack, so each one links to
  // more than its two neighbours. `prev` and `next` are already on the page.
  const shared = (a: readonly string[], b: readonly string[]) => a.filter((x) => b.includes(x)).length;
  const related = projects
    .filter((item) => ![slug, prev?.slug, next?.slug].includes(item.slug))
    .map((item) => ({
      item,
      score:
        2 * shared(item.categories, project.categories) +
        shared(item.technologies, project.technologies),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ item }) => item);
  const firstCategory = project.categories[0];
  const category = firstCategory ? tCats(firstCategory as Parameters<typeof tCats>[0]) : project.kind;
  const liveHref =
    project.links.live && isUsableHref(project.links.live) ? project.links.live : undefined;
  const repoHref =
    project.links.repo && isUsableHref(project.links.repo) ? project.links.repo : undefined;

  const breadcrumb = breadcrumbJsonLd(locale, [
    { name: tNav('home'), path: '/' },
    { name: tNav('projects'), path: '/projects' },
    { name: project.title, path: `/projects/${project.slug}` },
  ]);

  return (
    <article className="pb-[var(--section-y)]">
      <Container className="pt-10 md:pt-14">
        <nav
          aria-label={t('breadcrumb')}
          className="font-mono text-xs tracking-wide text-[var(--color-text-subtle)] uppercase"
        >
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="transition-colors hover:text-[var(--color-brand)]">
                {tNav('home')}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/projects" className="transition-colors hover:text-[var(--color-brand)]">
                {tNav('projects')}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-[var(--color-text)]">{renderContentText(project.title)}</li>
          </ol>
        </nav>

        <header className="mt-8 max-w-4xl">
          <p className="font-mono-label text-[var(--color-brand)]">
            {category} — {renderContentText(project.timeframe)}
            {project.group ? ` — ${project.group.label}` : ''}
          </p>
          <h1 className="mt-3 text-[length:var(--text-h1)] tracking-[var(--tracking-display)]">
            {renderContentText(project.title)}
          </h1>
          <p className="mt-5 max-w-[var(--prose-max)] text-[length:var(--text-lead)] leading-relaxed text-[var(--color-text-muted)]">
            {project.summary}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {project.confidential ? <Badge tone="muted">{t('confidential')}</Badge> : null}
            <Badge tone="brand">{tStatus(project.status)}</Badge>
            <Badge tone="mono">{project.role}</Badge>
            {project.kind === 'training' ? <Badge tone="muted">{t('training')}</Badge> : null}
          </div>

          {/* Above the fold on purpose. These were previously the last thing on
              the page, below the whole case study, where nobody found them. */}
          {liveHref || repoHref ? (
            <div className="mt-7">
              <div className="flex flex-wrap items-center gap-3">
                {liveHref ? (
                  <ButtonLink href={liveHref} variant="primary" external>
                    <ExternalLink className="h-4 w-4" aria-hidden />
                    {t('visitLive')}
                  </ButtonLink>
                ) : null}
                {repoHref ? (
                  <ButtonLink href={repoHref} variant="secondary" external>
                    <Code2 className="h-4 w-4" aria-hidden />
                    {t('viewSource')}
                  </ButtonLink>
                ) : null}
              </div>
              {liveHref && project.links.liveNote ? (
                <p className="mt-3 text-sm text-[var(--color-text-muted)]">
                  {project.links.liveNote}{' '}
                  <Link href="/contact" className="text-[var(--color-brand)] hover:underline">
                    {t('getInTouch')}
                  </Link>
                  .
                </p>
              ) : null}
              {liveHref && project.links.demoAccounts?.length ? (
                <div className="mt-4 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)]">
                  <p className="font-mono-label border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-[var(--color-text-subtle)]">
                    {t('demoAccess')}
                  </p>
                  <ul className="divide-y divide-[var(--color-border)]">
                    {project.links.demoAccounts.map((account) => (
                      <li
                        key={account.identifier}
                        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2.5 text-sm"
                      >
                        <span className="font-medium text-[var(--color-text)]">
                          {account.role}
                        </span>
                        <span
                          dir="ltr"
                          className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[var(--color-text-muted)]"
                        >
                          <EmailText email={account.identifier} />
                          <span aria-hidden>·</span>
                          <span>{account.password}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </header>

        {project.highlight ? (
          <dl className="mt-10 grid gap-6 border-t border-[var(--color-border)] pt-6 md:grid-cols-3">
            {(['problem', 'built', 'result'] as const).map((key) => (
              <div key={key}>
                <dt className="font-mono-label text-[var(--color-brand-hover)]">{tWork(`work.${key}`)}</dt>
                <dd className="mt-2 leading-relaxed text-[var(--color-text)]">{project.highlight?.[key]}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {project.metrics?.length ? (
          <dl className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-border)] sm:grid-cols-3">
            {project.metrics.map((metric) => (
              <div key={metric.label} className="bg-[var(--color-surface)] p-5">
                <dt className="font-mono text-[10px] tracking-[var(--tracking-label)] text-[var(--color-text-subtle)] uppercase">
                  {metric.label}
                </dt>
                <dd className="mt-2 font-[family-name:var(--font-syne)] text-xl font-semibold text-[var(--color-text)]">
                  <bdi>{metric.value}</bdi>
                </dd>
              </div>
            ))}
          </dl>
        ) : null}

        {/* A screenshot keeps its own aspect ratio so nothing is cropped out of
            the frame; the generated cover is drawn to fill whatever box it is
            given, so it takes the wider one. */}
        <figure className="mt-10 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-sunken)]">
          {project.thumbnail ? (
            <Image
              src={project.thumbnail.image}
              alt={project.thumbnail.alt}
              placeholder="blur"
              className="h-auto w-full"
              sizes="(max-width: 1280px) 100vw, 1200px"
              loading="eager"
              fetchPriority="high"
            />
          ) : (
            <div className="aspect-[16/7] w-full">
              <ProjectCover project={project} />
            </div>
          )}
        </figure>

        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <div className="sticky top-28 space-y-8">
              {project.hasCaseStudy ? (
                <nav aria-label={t('onThisPage')}>
                  <p className="font-mono-label mb-3 text-[var(--color-text-subtle)]">
                    {t('contents')}
                  </p>
                  <ul className="space-y-2">
                    {TOC.filter(([id]) => {
                      if (id === 'interface') return Boolean(project.gallery?.length);
                      return true;
                    }).map(([id, num, key]) => (
                      <li key={id}>
                        <a
                          href={`#${id}`}
                          className="group flex items-baseline gap-2 font-mono text-[11px] tracking-wide text-[var(--color-text-muted)] uppercase transition-colors hover:text-[var(--color-brand)]"
                        >
                          <span className="text-[var(--color-text-subtle)] tabular-nums group-hover:text-[var(--color-brand)]">
                            {num}
                          </span>
                          {t(`toc.${key}`)}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}

              <div>
                <p className="font-mono-label mb-3 text-[var(--color-text-subtle)]">{t('stack')}</p>
                <ul className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <li key={tech}>
                      <Badge tone="mono">{tech}</Badge>
                    </li>
                  ))}
                </ul>
              </div>

              <ButtonLink href="/contact" variant="primary" className="w-full">
                {t('discussWork')}
              </ButtonLink>
            </div>
          </aside>

          <div className="space-y-16 text-[var(--color-text-muted)] lg:col-span-9">
            <p className="prose-width text-[length:var(--text-body-lg)] leading-relaxed">
              {project.description}
            </p>

            {project.hasCaseStudy ? (
              <>
                <section id="problem" className="scroll-mt-28" aria-labelledby="problem-heading">
                  <SectionHeading id="problem" index="01" title={t('theProblem')} />
                  <p className="prose-width mt-5 leading-relaxed">{project.caseStudy.context}</p>
                  <Disclosure title={t('challenge')} className="mt-5">
                    <p>{project.caseStudy.problem}</p>
                  </Disclosure>
                </section>

                <section id="approach" className="scroll-mt-28" aria-labelledby="approach-heading">
                  <SectionHeading id="approach" index="02" title={t('technicalApproach')} />
                  <p className="prose-width mt-5 leading-relaxed">{project.caseStudy.approach}</p>
                  <Card variant="panel" className="mt-6">
                    <p className="font-mono-label text-[var(--color-brand-hover)]">
                      {t('architectureHeading')}
                    </p>
                    <p className="mt-3 leading-relaxed">{project.caseStudy.architecture.altText}</p>
                  </Card>
                </section>

                <section id="decisions" className="scroll-mt-28" aria-labelledby="decisions-heading">
                  <SectionHeading id="decisions" index="03" title={t('decisionsHeading')} />
                  <div className="mt-5">
                    {project.caseStudy.decisions.map((decision) => (
                      <Disclosure key={decision.decision} title={decision.decision}>
                        <dl className="space-y-3">
                          <div>
                            <dt className="font-mono-label text-[var(--color-text-subtle)]">
                              {t('insteadOf')}
                            </dt>
                            <dd className="mt-1">{decision.alternatives}</dd>
                          </div>
                          <div>
                            <dt className="font-mono-label text-[var(--color-text-subtle)]">{t('why')}</dt>
                            <dd className="mt-1">{decision.reasoning}</dd>
                          </div>
                          <div>
                            <dt className="font-mono-label text-[var(--color-accent)]">{t('tradeoff')}</dt>
                            <dd className="mt-1">{renderContentText(decision.tradeoff)}</dd>
                          </div>
                        </dl>
                      </Disclosure>
                    ))}
                  </div>
                </section>

                <section id="outcomes" className="scroll-mt-28" aria-labelledby="outcomes-heading">
                  <SectionHeading id="outcomes" index="04" title={t('outcomeHeading')} />
                  <ul className="prose-width mt-5 list-disc space-y-3 ps-5">
                    {project.caseStudy.outcomes.map((item) => (
                      <li key={item} className="leading-relaxed">
                        {renderContentText(item)}
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            ) : (
              <Card variant="panel">
                <p>{t('summaryOnly')}</p>
              </Card>
            )}

            {project.gallery?.length ? (
              <section id="interface" className="scroll-mt-28" aria-labelledby="interface-heading">
                <SectionHeading id="interface" index="05" title={t('interface')} />
                <div className="mt-7 grid gap-6 sm:grid-cols-2">
                  {project.gallery.map((shot) => (
                    <figure key={shot.image.src} className="min-w-0">
                      <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-sunken)]">
                        <Image
                          src={shot.image}
                          alt={shot.alt}
                          placeholder="blur"
                          className="h-auto w-full"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                      </div>
                      {shot.caption ? (
                        <figcaption className="mt-3 text-sm leading-relaxed">
                          {shot.caption}
                        </figcaption>
                      ) : null}
                    </figure>
                  ))}
                </div>
              </section>
            ) : null}

            {project.hasCaseStudy ? (
              <section id="retrospective" className="scroll-mt-28" aria-label={t('toc.retrospective')}>
                <Disclosure title={t('hardParts')}>
                  <ul className="list-disc space-y-2 ps-5">
                    {project.caseStudy.challenges.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </Disclosure>
                <Disclosure title={t('retrospectiveHeading')}>
                  <p>{project.caseStudy.retrospective}</p>
                </Disclosure>
                {project.caseStudy.stackDetail?.length ? (
                  <Disclosure title={t('stackDetail')}>
                    <div className="grid gap-5 sm:grid-cols-2">
                      {project.caseStudy.stackDetail.map((group) => (
                        <div key={group.category}>
                          <p className="font-mono-label text-[var(--color-brand-hover)]">{group.category}</p>
                          <ul className="mt-2 space-y-1">
                            {group.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </Disclosure>
                ) : null}
              </section>
            ) : null}
          </div>
        </div>

        <section className="mt-16 border-t border-[var(--color-border)] pt-8">
          <h2 className="font-mono-label text-[var(--color-text-subtle)]">{t('related')}</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/projects/${item.slug}`}
                  className="block h-full rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-[var(--color-text)] transition-colors hover:border-[var(--color-brand)]/40"
                >
                  {renderContentText(item.title)}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <nav
          className="mt-8 grid gap-4 border-t border-[var(--color-border)] pt-8 sm:grid-cols-2"
          aria-label={t('adjacent')}
        >
          {prev ? (
            <Link
              href={`/projects/${prev.slug}`}
              className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-brand)]/40"
            >
              <p className="font-mono-label text-[var(--color-text-subtle)]">{t('previous')}</p>
              <p className="mt-2 text-[var(--color-text)]">{renderContentText(prev.title)}</p>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/projects/${next.slug}`}
              className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-end transition-colors hover:border-[var(--color-brand)]/40 sm:col-start-2"
            >
              <p className="font-mono-label text-[var(--color-text-subtle)]">{t('next')}</p>
              <p className="mt-2 text-[var(--color-text)]">{renderContentText(next.title)}</p>
            </Link>
          ) : null}
        </nav>
      </Container>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd(locale, project)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
    </article>
  );
}
