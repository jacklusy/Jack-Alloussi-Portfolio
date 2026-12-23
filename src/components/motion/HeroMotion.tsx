import type { CSSProperties, ReactNode } from 'react';

export type HeroMotionProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Orchestrated hero entrance — the one deliberate page-load moment (≤900ms).
 *
 * Pure CSS on purpose: a JavaScript animation has to server-render the hero at
 * `opacity: 0`, which hides the largest text on the page until hydration.
 */
export function HeroMotion({ children, className }: HeroMotionProps) {
  return <div className={className}>{children}</div>;
}

export type HeroMotionItemProps = {
  children: ReactNode;
  /** Position in the stagger sequence. */
  order: number;
  /** `false` for the largest text: it rises without fading, so it is readable at once. */
  fade?: boolean;
  className?: string;
};

export function HeroMotionItem({ children, order, fade = true, className }: HeroMotionItemProps) {
  return (
    <div
      className={[fade ? 'enter-fade' : 'enter-rise', className].filter(Boolean).join(' ')}
      style={{ '--enter-delay': `${60 + order * 70}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
