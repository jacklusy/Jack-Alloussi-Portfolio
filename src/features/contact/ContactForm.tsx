'use client';

import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { getRecaptchaToken, loadRecaptcha, RECAPTCHA_SITE_KEY } from './recaptcha-client';
import {
  CONTACT_FIELDS,
  CONTACT_LIMITS,
  HONEYPOT_FIELD,
  validateField,
  type ContactField,
  type ContactValues,
  type FieldError,
  type FieldErrors,
} from './validation';

/** Failures shown under the button. Field problems are shown on the field. */
const FAILURES = [
  'rate_limited',
  'blocked',
  'captcha_missing',
  'captcha_expired',
  'captcha_failed',
  'captcha_unavailable',
  'unavailable',
  'send_failed',
  'network',
  'server',
] as const;
type Failure = (typeof FAILURES)[number];
type Status = { kind: 'idle' } | { kind: 'success' } | { kind: 'error'; code: Failure };

const CONTACT_EMAIL = 'jackalloussi23@gmail.com';
const TIMEOUT_MS = 20_000;

type FormValues = ContactValues & { [HONEYPOT_FIELD]: string };

export function ContactForm() {
  const t = useTranslations('contactForm');
  const locale = useLocale();
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  // State updates arrive too late to stop a second Enter press; a ref does not.
  const inFlight = useRef(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    // Check a field when the visitor leaves it, then live until it is fixed.
    mode: 'onTouched',
    defaultValues: { name: '', email: '', subject: '', message: '', [HONEYPOT_FIELD]: '' },
  });

  function message(field: ContactField, error: FieldError) {
    const key = `validation.${field}.${error}` as Parameters<typeof t>[0];
    return t(key, CONTACT_LIMITS[field]);
  }

  function rules(field: ContactField) {
    return {
      validate: (value: string) => {
        const error = validateField(field, value);
        return error ? message(field, error) : true;
      },
      onChange: () => setStatus((current) => (current.kind === 'success' ? { kind: 'idle' } : current)),
    };
  }

  async function send(values: FormValues) {
    let recaptchaToken: string | undefined;
    if (RECAPTCHA_SITE_KEY) {
      try {
        recaptchaToken = await getRecaptchaToken(locale);
      } catch {
        setStatus({ kind: 'error', code: navigator.onLine ? 'captcha_unavailable' : 'network' });
        return;
      }
    }

    let response: Response;
    try {
      response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, recaptchaToken }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch {
      setStatus({ kind: 'error', code: 'network' });
      return;
    }

    const payload = (await response.json().catch(() => null)) as {
      data?: { ok?: boolean };
      error?: string;
      fields?: FieldErrors;
    } | null;

    // Success only when the server says so, not merely on a 200.
    if (response.ok && payload?.data?.ok) {
      reset();
      setStatus({ kind: 'success' });
      return;
    }

    const rejected = CONTACT_FIELDS.filter((field) => payload?.fields?.[field]);
    if (rejected.length) {
      rejected.forEach((field, index) =>
        setError(
          field,
          { type: 'server', message: message(field, payload!.fields![field]!) },
          { shouldFocus: index === 0 },
        ),
      );
      setStatus({ kind: 'idle' });
      return;
    }

    const code = FAILURES.find((failure) => failure === payload?.error) ?? 'server';
    setStatus({ kind: 'error', code });
  }

  async function onSubmit(values: FormValues) {
    if (inFlight.current) return;
    inFlight.current = true;
    setStatus({ kind: 'idle' });
    try {
      await send(values);
    } finally {
      inFlight.current = false;
    }
  }

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit, () => setStatus({ kind: 'idle' }))(event)}
      // Google's script loads only once someone starts using the form.
      onFocus={() => loadRecaptcha(locale)}
      className="relative z-10 space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-5 shadow-[var(--shadow-md)] sm:p-6"
      noValidate
    >
      <Input
        label={t('name')}
        autoComplete="name"
        aria-required
        placeholder={t('namePlaceholder')}
        error={errors.name?.message}
        {...register('name', rules('name'))}
      />
      <Input
        label={t('email')}
        type="email"
        autoComplete="email"
        inputMode="email"
        aria-required
        dir="ltr"
        className="rtl:text-right"
        placeholder={t('emailPlaceholder')}
        error={errors.email?.message}
        {...register('email', rules('email'))}
      />
      <Input
        label={t('subject')}
        autoComplete="off"
        aria-required
        placeholder={t('subjectPlaceholder')}
        error={errors.subject?.message}
        {...register('subject', rules('subject'))}
      />
      <Textarea
        label={t('message')}
        aria-required
        placeholder={t('messagePlaceholder')}
        error={errors.message?.message}
        {...register('message', rules('message'))}
      />

      <div className="pointer-events-none absolute start-0 top-0 h-px w-px overflow-hidden opacity-0" aria-hidden="true">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          data-1p-ignore
          data-lpignore="true"
          {...register(HONEYPOT_FIELD)}
        />
      </div>

      <Button
        type="submit"
        isLoading={isSubmitting}
        className="w-full sm:w-auto"
        // Otherwise leaving a field shows its error, which moves this button
        // out from under the pointer and swallows the click.
        onMouseDown={(event) => event.preventDefault()}
      >
        {isSubmitting ? t('sending') : t('send')}
      </Button>

      <div aria-live="polite" className="text-sm">
        {status.kind === 'success' ? (
          <p className="rounded-[var(--radius-md)] border border-[var(--color-success)] p-4 text-[var(--color-success)]">
            {t('success')}
          </p>
        ) : null}
        {status.kind === 'error' ? (
          <p className="rounded-[var(--radius-md)] border border-[var(--color-danger)] p-4 text-[var(--color-danger)]">
            {t(`errors.${status.code}`)}{' '}
            <a className="underline" href={`mailto:${CONTACT_EMAIL}`} dir="ltr">
              {CONTACT_EMAIL}
            </a>
          </p>
        ) : null}
      </div>

      {RECAPTCHA_SITE_KEY ? (
        // Google allows hiding its floating badge only if this notice is shown.
        <p className="text-xs text-[var(--color-text-muted)]">
          {t.rich('recaptchaNotice', {
            privacy: (chunks) => (
              <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
                {chunks}
              </a>
            ),
            terms: (chunks) => (
              <a className="underline" href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
                {chunks}
              </a>
            ),
          })}
        </p>
      ) : null}
    </form>
  );
}
