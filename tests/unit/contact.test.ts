import { beforeEach, describe, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({
  NODE_ENV: 'production' as string,
  NEXT_PUBLIC_SITE_URL: 'https://jackalloussi.online',
  NEXT_PUBLIC_RECAPTCHA_SITE_KEY: 'test-site-key' as string | undefined,
  RECAPTCHA_SECRET_KEY: 'test-secret-key' as string | undefined,
  RESEND_API_KEY: 'test-resend-key',
  CONTACT_TO_EMAIL: 'owner@example.com',
  CONTACT_FROM_EMAIL: 'site@example.com',
  CONTACT_RATE_LIMIT_MAX: 2,
  CONTACT_RATE_LIMIT_WINDOW_MS: 60_000,
}));
const send = vi.hoisted(() => vi.fn());

vi.mock('@/lib/env', () => ({ env }));
vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
  },
}));

import { POST } from '@/app/api/contact/route';
import { validateContact } from '@/features/contact/validation';

const valid = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  subject: 'Interview',
  message: 'We would like to talk about a backend role.',
  recaptchaToken: 'token',
};

const google = vi.fn();
let nextIp = 0;

function post(body: unknown, ip = `10.0.0.${++nextIp}`) {
  return POST(
    new Request('https://jackalloussi.online/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

function googleSays(result: object) {
  google.mockImplementation(async () => new Response(JSON.stringify(result)));
}

beforeEach(() => {
  vi.stubGlobal('fetch', google);
  google.mockReset();
  send.mockReset().mockResolvedValue({ data: { id: '1' }, error: null });
  googleSays({ success: true, score: 0.9, action: 'contact', hostname: 'jackalloussi.online' });
});

describe('field rules', () => {
  it('reports every empty field', () => {
    expect(validateContact({})).toEqual({
      ok: false,
      fields: { name: 'required', email: 'required', subject: 'required', message: 'required' },
    });
  });

  it.each(['name@domain.c', 'a..b@example.com', 'name@', 'name example.com', 'name@domain'])(
    'rejects the email %s',
    (email) => {
      expect(validateContact({ ...valid, email })).toEqual({ ok: false, fields: { email: 'invalid' } });
    },
  );

  it('accepts real addresses, Arabic names and surrounding spaces', () => {
    for (const email of ['a@b.co', 'first.last+tag@sub.example.co.uk', '  jane@example.com  ']) {
      expect(validateContact({ ...valid, email }).ok).toBe(true);
    }
    expect(validateContact({ ...valid, name: 'جاك' }).ok).toBe(true);
  });

  it('enforces lengths after trimming', () => {
    expect(validateContact({ ...valid, message: `   short   ` })).toMatchObject({ fields: { message: 'tooShort' } });
    expect(validateContact({ ...valid, message: 'x'.repeat(5001) })).toMatchObject({ fields: { message: 'tooLong' } });
    expect(validateContact({ ...valid, name: '123' })).toMatchObject({ fields: { name: 'invalid' } });
  });
});

describe('POST /api/contact', () => {
  async function expectRejected(body: unknown, status: number, error: string) {
    const response = await post(body);
    expect(response.status).toBe(status);
    expect(await response.json()).toMatchObject({ error });
    expect(send).not.toHaveBeenCalled();
  }

  it('sends a valid, verified message', async () => {
    const response = await post(valid);
    expect(await response.json()).toEqual({ data: { ok: true } });
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0]![0]).toMatchObject({ replyTo: 'jane@example.com', to: ['owner@example.com'] });
  });

  it('names the failing fields', async () => {
    const response = await post({ ...valid, email: 'nope', subject: '' });
    expect(await response.json()).toEqual({
      error: 'validation_failed',
      fields: { email: 'invalid', subject: 'required' },
    });
  });

  it('rejects malformed JSON', () => expectRejected('{', 400, 'invalid_request'));
  // Autofill extensions fill hidden fields, so an extra one must not matter.
  it('ignores unknown fields', async () => {
    expect((await post({ ...valid, hp_ref_code: 'filled by an extension' })).status).toBe(200);
  });

  it('rejects a missing token', () =>
    expectRejected({ ...valid, recaptchaToken: undefined }, 403, 'captcha_missing'));

  it('rejects an invalid token', async () => {
    googleSays({ success: false, 'error-codes': ['invalid-input-response'] });
    await expectRejected(valid, 403, 'captcha_failed');
  });

  it('rejects an expired or reused token', async () => {
    googleSays({ success: false, 'error-codes': ['timeout-or-duplicate'] });
    await expectRejected(valid, 403, 'captcha_expired');
  });

  it.each([
    ['a low score', { score: 0.1 }],
    ['another action', { action: 'login' }],
    ['another hostname', { hostname: 'evil.example' }],
  ])('rejects %s', async (_, change) => {
    googleSays({ success: true, score: 0.9, action: 'contact', hostname: 'jackalloussi.online', ...change });
    await expectRejected(valid, 403, 'captcha_failed');
  });

  it('fails closed when Google cannot be reached', async () => {
    google.mockRejectedValue(new Error('offline'));
    await expectRejected(valid, 503, 'captcha_unavailable');
  });

  it('skips the check while no keys are configured', async () => {
    env.RECAPTCHA_SECRET_KEY = undefined;
    const response = await post({ ...valid, recaptchaToken: undefined });
    env.RECAPTCHA_SECRET_KEY = 'test-secret-key';
    expect(response.status).toBe(200);
    expect(google).not.toHaveBeenCalled();
  });

  it('never sends from a mailbox provider address', async () => {
    env.CONTACT_FROM_EMAIL = 'Jane <jane@gmail.com>';
    await post(valid);
    env.CONTACT_FROM_EMAIL = 'site@example.com';
    expect(send.mock.calls[0]![0].from).toContain('onboarding@resend.dev');
  });

  it('reports a delivery failure', async () => {
    send.mockResolvedValue({ data: null, error: { name: 'application_error', message: 'x' } });
    const response = await post(valid);
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: 'send_failed' });
  });

  it('limits sends, without counting rejected attempts', async () => {
    const ip = '10.9.9.9';
    for (let i = 0; i < 4; i++) expect((await post({ ...valid, email: 'x' }, ip)).status).toBe(400);
    expect((await post(valid, ip)).status).toBe(200);
    expect((await post(valid, ip)).status).toBe(200);
    const blocked = await post(valid, ip);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('Retry-After')).toBeTruthy();
  });
});
