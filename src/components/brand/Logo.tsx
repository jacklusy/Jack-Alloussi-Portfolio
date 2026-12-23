import { MARK_PATH, MARK_RATIO, MARK_VIEWBOX } from '@/components/brand/paths';
import { cn } from '@/lib/utils';

/** Decorative: the name always sits next to it, or the parent carries the label. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      width={Math.round(20 * MARK_RATIO)}
      height={20}
      fill="currentColor"
      className={cn('shrink-0', className)}
      aria-hidden
      focusable="false"
    >
      <path d={MARK_PATH} />
    </svg>
  );
}

/**
 * The lockup used on the site: mark, then name. The mark follows the reading
 * direction (right of the name in Arabic) and is never mirrored.
 */
export function Logo({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2.5', className)}>
      <BrandMark />
      <span className="truncate font-[family-name:var(--font-syne)] text-sm font-bold tracking-[-0.01em] sm:text-base">
        {name}
      </span>
    </span>
  );
}
