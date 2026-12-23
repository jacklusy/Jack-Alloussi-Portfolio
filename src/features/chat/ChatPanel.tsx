'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { profileStructure } from '@/content/profile';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/config';
import { ANSWERS, STARTERS, TOPICS, type ChatLink, type QuestionId, type TopicId } from './faq';

type Text = typeof import('@/i18n/content/en/chat.json');

// One chunk per language, fetched from this site the first time the chat opens.
const TEXT: Record<Locale, () => Promise<{ default: Text }>> = {
  en: () => import('@/i18n/content/en/chat.json'),
  de: () => import('@/i18n/content/de/chat.json'),
  fr: () => import('@/i18n/content/fr/chat.json'),
  ar: () => import('@/i18n/content/ar/chat.json'),
};

type Message = { id: number; from: 'visitor' | 'assistant'; question: QuestionId };
/** What the reply tray shows: follow-ups, the topic list, or one topic. */
type Tray = 'next' | 'topics' | TopicId;

const PHONE = '(max-width: 639px)';
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const chip =
  'min-h-11 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] px-4 py-2 text-start text-sm text-[var(--color-text)] transition-[border-color,background-color,transform] duration-[var(--duration-micro)] hover:border-[var(--color-brand)] hover:bg-[var(--color-brand-subtle)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] aria-disabled:opacity-50';
const linkClass =
  'inline-flex min-h-9 items-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm font-medium text-[var(--color-brand)] hover:border-[var(--color-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]';
const iconButton =
  'inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-surface-sunken)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]';
const bubble = {
  assistant:
    'chat-in me-8 self-start whitespace-pre-line rounded-2xl rounded-ss-sm bg-[var(--color-surface-sunken)] px-4 py-3 text-sm leading-relaxed text-[var(--color-text)]',
  visitor:
    'chat-in ms-8 self-end rounded-2xl rounded-se-sm bg-[var(--color-brand)] px-4 py-3 text-sm text-[var(--color-on-accent)]',
};

export function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const locale = useLocale() as Locale;
  const [text, setText] = useState<Text | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tray, setTray] = useState<Tray>('next');
  const [typing, setTyping] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const replies = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  // A ref, so a second click in the same frame is ignored too.
  const busy = useRef(false);
  const nextId = useRef(0);

  useEffect(() => {
    let live = true;
    void TEXT[locale]().then((module) => live && setText(module.default));
    return () => {
      live = false;
    };
  }, [locale]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // A dialog: modal on phones, where it covers the page, and not on larger screens.
  useEffect(() => {
    const element = dialog.current;
    if (!element || !text) return;
    if (open && !element.open) {
      if (window.matchMedia(PHONE).matches) element.showModal();
      else element.show();
      replies.current?.querySelector('button')?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open, text]);

  useEffect(() => {
    const element = log.current;
    element?.scrollTo({ top: element.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [messages, typing, open]);

  // If focus was waiting in the tray, move it to the first new choice.
  useEffect(() => {
    if (!typing && document.activeElement === replies.current) {
      replies.current?.querySelector('button')?.focus();
    }
  }, [typing, tray]);

  if (!text) return null;

  const lastAsked = messages.findLast((message) => message.from === 'assistant')?.question;
  const choices: readonly QuestionId[] =
    tray === 'next'
      ? lastAsked
        ? ANSWERS[lastAsked].next
        : STARTERS
      : (TOPICS.find((topic) => topic.id === tray)?.questions ?? []);

  function ask(question: QuestionId) {
    if (busy.current) return;
    busy.current = true;
    replies.current?.focus();
    setMessages((all) => [...all, { id: nextId.current++, from: 'visitor', question }]);
    setTyping(true);
    const length = text!.questions[question].answer.length;
    timer.current = window.setTimeout(
      () => {
        setMessages((all) => [...all, { id: nextId.current++, from: 'assistant', question }]);
        setTyping(false);
        setTray('next');
        busy.current = false;
      },
      reducedMotion() ? 250 : Math.min(1100, 450 + length * 2),
    );
  }

  function show(next: Tray) {
    if (busy.current) return;
    replies.current?.focus();
    setTray(next);
  }

  // The tray keeps focus across a change of choices.
  function restart() {
    window.clearTimeout(timer.current);
    busy.current = false;
    setTyping(false);
    setMessages([]);
    setTray('next');
    replies.current?.querySelector('button')?.focus();
  }

  function renderLink(link: ChatLink) {
    // Leaving for another page on a phone: close, so the page can be seen.
    const followed = () => window.matchMedia(PHONE).matches && onClose();
    if (link.kind === 'page') {
      return (
        <Link key={link.href} href={link.href} className={linkClass} onClick={followed}>
          {text!.links[link.label]}
        </Link>
      );
    }
    const cv = locale === 'de' ? profileStructure.cv.de : profileStructure.cv.default;
    const href =
      link.kind === 'cv'
        ? cv.href
        : profileStructure.socials.find((social) => social.id === link.kind)!.href;
    return (
      <a
        key={link.kind}
        href={href}
        className={linkClass}
        {...(link.kind === 'cv' ? { download: cv.filename } : {})}
        {...(link.kind === 'github' || link.kind === 'linkedin'
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {})}
      >
        {text!.links[link.kind]}
      </a>
    );
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="chat-title"
      className="chat-panel fixed inset-x-0 bottom-0 top-auto z-[var(--z-drawer)] m-0 h-[92dvh] max-h-none w-full max-w-none flex-col overflow-hidden rounded-t-[var(--radius-xl)] border border-[var(--color-border-strong)] bg-[var(--color-bg)] p-0 text-[var(--color-text)] shadow-[var(--shadow-lg)] open:flex sm:inset-x-auto sm:bottom-24 sm:end-6 sm:h-[min(40rem,calc(100dvh-8rem))] sm:w-[24.5rem] sm:rounded-[var(--radius-xl)]"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
    >
      <header className="flex items-center gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface-raised)] px-4 py-3">
        <Image
          src={profileStructure.portrait.src}
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 rounded-full object-cover object-top"
        />
        <div className="min-w-0 flex-1">
          <h2 id="chat-title" className="text-sm font-semibold">
            {text.title}
          </h2>
          <p className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--color-success)]" aria-hidden />
            {text.status}
          </p>
        </div>
        <button type="button" className={iconButton} onClick={restart} aria-label={text.restart} title={text.restart}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" />
          </svg>
        </button>
        <button type="button" className={iconButton} onClick={onClose} aria-label={text.close} title={text.close}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </header>

      <div
        ref={log}
        role="log"
        aria-label={text.log}
        aria-live="polite"
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-4"
      >
        <p className={bubble.assistant}>{text.welcome}</p>
        {messages.map(({ id, from, question }) => {
          const links = from === 'assistant' ? ANSWERS[question].links : undefined;
          return (
            <div key={id} className="contents">
              <p className={bubble[from]}>
                <span className="sr-only">{from === 'visitor' ? text.you : text.assistant}: </span>
                {from === 'visitor' ? text.questions[question].question : text.questions[question].answer}
              </p>
              {links ? <div className="chat-in flex flex-wrap gap-2">{links.map(renderLink)}</div> : null}
            </div>
          );
        })}
        {typing ? (
          <p className={`${bubble.assistant} flex gap-1 py-4`}>
            <span className="sr-only">{text.typing}</span>
            {[0, 1, 2].map((dot) => (
              <span key={dot} className="chat-dot" style={{ animationDelay: `${dot * 140}ms` }} aria-hidden />
            ))}
          </p>
        ) : null}
      </div>

      <div
        ref={replies}
        tabIndex={-1}
        className="flex max-h-[42%] shrink-0 flex-wrap gap-2 overflow-y-auto border-t border-[var(--color-border)] bg-[var(--color-surface)] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] focus:outline-none"
      >
        {tray === 'topics'
          ? TOPICS.map((topic) => (
              <button key={topic.id} type="button" className={chip} onClick={() => show(topic.id)}>
                {text.topics[topic.id]}
              </button>
            ))
          : choices.map((question) => (
              <button
                key={question}
                type="button"
                className={chip}
                aria-disabled={typing}
                onClick={() => ask(question)}
              >
                {text.questions[question].question}
              </button>
            ))}
        {tray === 'topics' ? null : (
          <button
            type="button"
            className={`${chip} font-medium text-[var(--color-brand)]`}
            aria-disabled={typing}
            onClick={() => show('topics')}
          >
            {tray === 'next' ? text.allTopics : text.back}
          </button>
        )}
      </div>
    </dialog>
  );
}
