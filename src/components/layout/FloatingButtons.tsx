'use client';

import { useEffect, useState } from 'react';

const ring =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)]';

/** Round WhatsApp link, sized to sit beside the chat button. */
export function WhatsAppButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#25d366] text-[#06301a] shadow-[var(--shadow-lg)] transition-transform duration-[var(--duration-micro)] hover:scale-105 active:scale-95 ${ring}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-7 w-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M3.5 20.5 4.8 16a8.6 8.6 0 1 1 3.3 3.2Z" />
        <path
          d="M9 8.2c.3-.6.9-.6 1.2 0l.8 1.8-.8 1c.8 1.6 1.9 2.6 3.4 3.4l1-.9 1.8.9c.3.9-.5 2-1.7 2-3.3-.2-6.5-3.4-6.7-6.5 0-.7.4-1.3 1-1.7Z"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    </a>
  );
}

/** Small button that appears once the visitor has scrolled down. */
export function ScrollTopButton({ label }: { label: string }) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => setShown(window.scrollY > 500);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  if (!shown) return null;

  function toTop() {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  }

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label={label}
      title={label}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] text-[var(--color-text)] shadow-[var(--shadow-md)] hover:bg-[var(--color-surface-sunken)] ${ring}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </button>
  );
}
