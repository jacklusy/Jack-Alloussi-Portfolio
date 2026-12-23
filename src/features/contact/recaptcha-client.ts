/** Loads reCAPTCHA v3 on demand and fetches one token per submission. */
export const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

type Grecaptcha = {
  ready: (callback: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
};

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

let loading: Promise<Grecaptcha> | null = null;

export function loadRecaptcha(locale: string): Promise<Grecaptcha> | null {
  if (!RECAPTCHA_SITE_KEY) return null;
  loading ??= new Promise<Grecaptcha>((resolve, reject) => {
    const script = document.createElement('script');
    const giveUp = () => {
      loading = null; // let the next attempt try again
      script.remove();
      reject(new Error('reCAPTCHA did not load'));
    };
    const timer = window.setTimeout(giveUp, 10_000);
    script.src = `https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}&hl=${locale}`;
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timer);
      giveUp();
    };
    script.onload = () => {
      window.grecaptcha?.ready(() => {
        window.clearTimeout(timer);
        resolve(window.grecaptcha!);
      });
    };
    document.head.appendChild(script);
  });
  // Preloading on focus must not raise an unhandled rejection.
  loading.catch(() => {});
  return loading;
}

export async function getRecaptchaToken(locale: string): Promise<string> {
  const grecaptcha = await loadRecaptcha(locale)!;
  // Must match RECAPTCHA_ACTION on the server.
  return grecaptcha.execute(RECAPTCHA_SITE_KEY!, { action: 'contact' });
}
