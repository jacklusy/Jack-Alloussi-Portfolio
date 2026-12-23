/**
 * Contact form rules, shared by the browser and `/api/contact` so the two can
 * never disagree. Plain functions on purpose: zod would add a large chunk to
 * the client bundle.
 */
export const CONTACT_LIMITS = {
  name: { min: 2, max: 100 },
  email: { min: 6, max: 254 },
  subject: { min: 3, max: 120 },
  message: { min: 20, max: 5000 },
} as const;

export const CONTACT_FIELDS = ['name', 'email', 'subject', 'message'] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];
export type ContactValues = Record<ContactField, string>;
export type FieldError = 'required' | 'invalid' | 'tooShort' | 'tooLong';
export type FieldErrors = Partial<Record<ContactField, FieldError>>;

// Dot-separated local part, dot-separated domain labels, ending of 2+ letters.
const EMAIL_PATTERN =
  /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export function validateField(field: ContactField, raw: unknown): FieldError | undefined {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value) return 'required';
  if (value.length > CONTACT_LIMITS[field].max) return 'tooLong';
  if (field === 'email') return EMAIL_PATTERN.test(value) ? undefined : 'invalid';
  if (value.length < CONTACT_LIMITS[field].min) return 'tooShort';
  // A name needs at least one letter, in any script.
  if (field === 'name' && !/\p{L}/u.test(value)) return 'invalid';
  return undefined;
}

export function validateContact(
  input: unknown,
): { ok: true; values: ContactValues } | { ok: false; fields: FieldErrors } {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>;
  const fields: FieldErrors = {};
  const values = {} as ContactValues;
  for (const field of CONTACT_FIELDS) {
    const error = validateField(field, source[field]);
    if (error) fields[field] = error;
    else values[field] = (source[field] as string).trim();
  }
  return Object.keys(fields).length ? { ok: false, fields } : { ok: true, values };
}

/** Hidden spam trap. Deliberately a name no browser or password manager fills. */
export const HONEYPOT_FIELD = 'hp_ref_code';
