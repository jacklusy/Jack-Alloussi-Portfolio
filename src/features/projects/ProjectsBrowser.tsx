'use client';

import { Suspense, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { ProjectsFilter } from '@/features/projects/ProjectsFilter';

type Item = {
  slug: string;
  title: string;
  technologies: readonly string[];
  categories: readonly string[];
  card: ReactNode;
};

type Props = {
  items: Item[];
  categories: string[];
  topTechs: string[];
  heading: string;
  emptyText: string;
};

type Active = { tech?: string | undefined; category?: string | undefined; q?: string | undefined };

/**
 * Filtering happens in the browser so the page itself can be built ahead of
 * time: the static HTML lists every project, and `?tech=`, `?category=` and
 * `?q=` narrow it after load.
 */
export function ProjectsBrowser(props: Props) {
  return (
    <Suspense fallback={<View {...props} active={{}} />}>
      <FromUrl {...props} />
    </Suspense>
  );
}

function FromUrl(props: Props) {
  const params = useSearchParams();
  const pick = (key: string) => params.get(key)?.trim() || undefined;
  return (
    <View {...props} active={{ tech: pick('tech'), category: pick('category'), q: pick('q') }} />
  );
}

function View({
  items,
  categories,
  topTechs,
  heading,
  emptyText,
  active,
}: Props & { active: Active }) {
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const { tech, category, q } = active;
  const filtered = items.filter(
    (item) =>
      (!tech || item.technologies.some((value) => same(value, tech))) &&
      (!category || item.categories.some((value) => same(value, category))) &&
      // Titles are searched in the visitor's own language.
      (!q || item.title.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <>
      <div className="mt-10">
        <ProjectsFilter
          categories={categories}
          topTechs={topTechs}
          activeTech={tech}
          activeCategory={category}
          activeQuery={q}
          resultCount={filtered.length}
          totalCount={items.length}
        />
      </div>

      <h2 className="sr-only">{heading}</h2>

      {filtered.length === 0 ? (
        <p className="mt-12 text-[var(--color-text-muted)]" role="status">
          {emptyText}
        </p>
      ) : (
        <ul className="mt-12 grid auto-rows-fr gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          {filtered.map((item) => (
            <li key={item.slug} className="h-full min-w-0">
              {item.card}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
