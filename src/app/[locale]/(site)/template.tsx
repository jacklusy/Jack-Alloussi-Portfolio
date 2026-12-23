'use client';

import { usePathname } from '@/i18n/navigation';
import type { ReactNode } from 'react';

export type TemplateProps = {
  children: ReactNode;
};

/**
 * Soft route transition — opacity + slight rise, skipped under reduced motion.
 * Skipped on the homepage, where the hero runs its own entrance.
 *
 * CSS rather than JavaScript so the server-rendered page is visible before
 * hydration.
 */
export default function Template({ children }: TemplateProps) {
  const pathname = usePathname();

  return pathname === '/' ? <>{children}</> : <div className="enter-page">{children}</div>;
}
