/** Server-side reCAPTCHA v3 verification. Never import this from client code. */
export const RECAPTCHA_ACTION = 'contact';
const MIN_SCORE = 0.5;
const VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';

export type CaptchaResult =
  | { ok: true }
  | { ok: false; code: 'captcha_missing' | 'captcha_expired' | 'captcha_failed' | 'captcha_unavailable' };

type SiteVerify = {
  success?: boolean;
  score?: number;
  action?: string;
  hostname?: string;
  'error-codes'?: string[];
};

export async function verifyRecaptcha({
  secret,
  token,
  ip,
  hostnames,
}: {
  secret: string;
  token: unknown;
  ip: string;
  hostnames: string[];
}): Promise<CaptchaResult> {
  if (typeof token !== 'string' || !token || token.length > 4096) {
    return { ok: false, code: 'captcha_missing' };
  }

  let result: SiteVerify;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip !== 'unknown') body.set('remoteip', ip);
    const response = await fetch(VERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { ok: false, code: 'captcha_unavailable' };
    result = (await response.json()) as SiteVerify;
  } catch {
    return { ok: false, code: 'captcha_unavailable' };
  }

  if (!result.success) {
    const codes = result['error-codes'] ?? [];
    if (codes.includes('timeout-or-duplicate')) return { ok: false, code: 'captcha_expired' };
    // A wrong secret is our fault, not the visitor's.
    if (codes.some((code) => code.endsWith('input-secret'))) {
      console.error('[contact] reCAPTCHA secret key is rejected by Google');
      return { ok: false, code: 'captcha_unavailable' };
    }
    return { ok: false, code: 'captcha_failed' };
  }

  if (
    result.action !== RECAPTCHA_ACTION ||
    (result.score ?? 0) < MIN_SCORE ||
    !hostnames.includes(result.hostname ?? '')
  ) {
    return { ok: false, code: 'captcha_failed' };
  }

  return { ok: true };
}
