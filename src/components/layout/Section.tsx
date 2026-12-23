import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { DirIcon } from '@/components/ui/DirIcon';
import { Container } from '@/components/layout/Container';
import { cn } from '@/lib/utils';

export type SectionProps = {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  headerAction?: { label: string; href: string };
};

/** A titled band of the page. Server-rendered, always visible. */
export function Section({ id, title, description, children, className, headerAction }: SectionProps) {
  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-[calc(var(--header-height)+1rem)] border-t border-[var(--color-border)] py-16 md:py-24',
        className,
      )}
      aria-labelledby={`${id}-title`}
    >
      <Container>
        <header className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between md:mb-14">
          <div className="max-w-[var(--prose-max)]">
            <h2
              id={`${id}-title`}
              className="text-[length:var(--text-h2)] tracking-tight text-[var(--color-text)]"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-3 text-[length:var(--text-body-lg)] text-[var(--color-text-muted)]">
                {description}
              </p>
            ) : null}
          </div>
          {headerAction ? (
            <Link
              href={headerAction.href}
              className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-medium text-[var(--color-brand-hover)] hover:underline"
            >
              {headerAction.label}
              <DirIcon icon={ArrowRight} className="h-4 w-4" />
            </Link>
          ) : null}
        </header>
        {children}
      </Container>
    </section>
  );
}
