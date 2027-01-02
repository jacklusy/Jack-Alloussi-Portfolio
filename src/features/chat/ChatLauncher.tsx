'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';

// Nothing of the chat is downloaded until someone opens it.
const ChatPanel = dynamic(() => import('./ChatPanel').then((module) => module.ChatPanel), {
  ssr: false,
});

const TIP_KEY = 'chat-tip-seen';

/** `children` are the other floating buttons, shown in the same row before the chat button. */
export function ChatLauncher({ children }: { children?: ReactNode }) {
  const t = useTranslations('chat');
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const [tip, setTip] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  // The introduction shows once per visit, after a moment, and leaves by itself.
  useEffect(() => {
    if (used || sessionStorage.getItem(TIP_KEY)) return;
    const show = window.setTimeout(() => {
      setTip(true);
      sessionStorage.setItem(TIP_KEY, '1');
    }, 6000);
    const hide = window.setTimeout(() => setTip(false), 16000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [used]);

  const close = useCallback(() => {
    setOpen(false);
    button.current?.focus();
  }, []);

  function toggle() {
    setTip(false);
    setUsed(true);
    setOpen((value) => !value);
  }

  return (
    <div className="print:hidden">
      {used ? <ChatPanel open={open} onClose={close} /> : null}

      <div className="fixed end-4 bottom-4 z-30 flex items-center gap-3 sm:end-6 sm:bottom-6">
        {tip && !open ? (
          <div className="chat-in absolute end-0 bottom-full mb-3 flex w-max items-center gap-1 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] py-1 ps-4 pe-1 text-sm text-[var(--color-text)] shadow-[var(--shadow-md)]">
            <button type="button" className="min-h-9" onClick={toggle}>
              {t('tooltip')}
            </button>
            <button
              type="button"
              className="h-9 w-9 rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-surface-sunken)]"
              aria-label={t('dismiss')}
              onClick={() => setTip(false)}
            >
              ×
            </button>
          </div>
        ) : null}
        {children}
        <button
          ref={button}
          type="button"
          onClick={toggle}
          aria-label={t('open')}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={`relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-brand)] text-[var(--color-on-accent)] shadow-[var(--shadow-lg)] transition-transform duration-[var(--duration-micro)] hover:scale-105 focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)] focus-visible:outline-none active:scale-95 ${used ? '' : 'chat-pulse'}`}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 20l1.6-4.6A7.5 7.5 0 1 1 20 11.5Z" />
            <path d="M9 11.5h.01M12.5 11.5h.01M16 11.5h.01" strokeWidth="2.4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
