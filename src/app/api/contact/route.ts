import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import {
  buildContactEmailHtml,
  buildContactEmailText,
} from '@/features/contact/contact-email-template';
import { verifyRecaptcha } from '@/features/contact/recaptcha';
import { HONEYPOT_FIELD, validateContact, type FieldErrors } from '@/features/contact/validation';
import { env } from '@/lib/env';

const MAX_BODY_BYTES = 32_000;
const RESEND_SENDER = 'Jack Alloussi Portfolio <onboarding@resend.dev>';
// Resend refuses to send from a mailbox provider's domain, so fall back to its
// own sender, which may deliver to the account owner. Replies still go to the visitor.
const MAILBOX_PROVIDER = /@(gmail|googlemail|outlook|hotmail|live|yahoo|icloud)\.[a-z.]+>?\s*$/i;
/** Requests of any kind per window, as a multiple of the send limit. */
const ATTEMPT_FACTOR = 6;

type RateBucket = { count: number; resetAt: number };

// In memory, so per server instance: a speed bump that backs up reCAPTCHA.
const buckets = new Map<string, RateBucket>();

function getClientIp(request: Request): string {
  // The site sits behind Cloudflare, so x-forwarded-for holds its edge address.
  return (
    request.headers.get('cf-connecting-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown'
  );
}

/** Counts one hit; returns the seconds to wait once `max` is used up. */
function hit(key: string, max: number): number | null {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [id, bucket] of buckets) if (bucket.resetAt < now) buckets.delete(id);
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + env.CONTACT_RATE_LIMIT_WINDOW_MS });
    return null;
  }
  if (bucket.count >= max) return Math.ceil((bucket.resetAt - now) / 1000);
  bucket.count += 1;
  return null;
}

function fail(error: string, status: number, extra?: { fields?: FieldErrors; retryAfter?: number }) {
  return NextResponse.json(
    { error, ...(extra?.fields ? { fields: extra.fields } : {}) },
    {
      status,
      ...(extra?.retryAfter ? { headers: { 'Retry-After': String(extra.retryAfter) } } : {}),
    },
  );
}

export async function POST(request: Request) {
  const ip = getClientIp(request);

  const floodWait = hit(`attempt:${ip}`, env.CONTACT_RATE_LIMIT_MAX * ATTEMPT_FACTOR);
  if (floodWait) return fail('rate_limited', 429, { retryAfter: floodWait });

  if (!request.headers.get('content-type')?.includes('application/json')) {
    return fail('invalid_request', 415);
  }

  let body: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return fail('invalid_request', 413);
    const json: unknown = JSON.parse(text);
    if (typeof json !== 'object' || json === null) return fail('invalid_request', 400);
    body = json as Record<string, unknown>;
  } catch {
    return fail('invalid_request', 400);
  }

  const checked = validateContact(body);
  if (!checked.ok) return fail('validation_failed', 400, { fields: checked.fields });

  // Say it was not sent: a real visitor whose browser filled the hidden field
  // must never be told their message arrived.
  if (body[HONEYPOT_FIELD]) return fail('blocked', 400);

  if (env.RECAPTCHA_SECRET_KEY && env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) {
    const site = new URL(env.NEXT_PUBLIC_SITE_URL).hostname;
    const captcha = await verifyRecaptcha({
      secret: env.RECAPTCHA_SECRET_KEY,
      token: body.recaptchaToken,
      ip,
      hostnames: [site, `www.${site}`, ...(env.NODE_ENV === 'production' ? [] : ['localhost'])],
    });
    if (!captcha.ok) {
      return fail(captcha.code, captcha.code === 'captcha_unavailable' ? 503 : 403);
    }
  }

  // Only messages that pass every check count against the send limit, so
  // correcting a typo never locks anyone out.
  const sendWait = hit(`send:${ip}`, env.CONTACT_RATE_LIMIT_MAX);
  if (sendWait) return fail('rate_limited', 429, { retryAfter: sendWait });

  const { name, email, subject, message } = checked.values;
  const emailPayload = { name, email, subject, message, receivedAt: new Date() };

  if (!env.RESEND_API_KEY) {
    if (env.NODE_ENV === 'production') return fail('unavailable', 503);
    console.info('[contact] Dev mode: email not sent');
    return NextResponse.json({ data: { ok: true } });
  }

  if (!env.CONTACT_TO_EMAIL) return fail('unavailable', 503);

  try {
    const { error } = await new Resend(env.RESEND_API_KEY).emails.send({
      from: MAILBOX_PROVIDER.test(env.CONTACT_FROM_EMAIL) ? RESEND_SENDER : env.CONTACT_FROM_EMAIL,
      to: [env.CONTACT_TO_EMAIL],
      replyTo: email,
      subject: `[Portfolio] ${subject.replace(/\s+/g, ' ')}`,
      html: buildContactEmailHtml(emailPayload),
      text: buildContactEmailText(emailPayload),
    });

    // Log the provider's error name only: its message can quote the sender.
    if (error) {
      console.error('[contact] Resend rejected the message:', error.name);
      return fail('send_failed', 500);
    }
    return NextResponse.json({ data: { ok: true } });
  } catch {
    console.error('[contact] Could not reach Resend');
    return fail('send_failed', 500);
  }
}
