import { t } from '@/i18n/core';
/** Algerian mobile networks: 05 Ooredoo, 06 Mobilis, 07 Djezzy. */
const NATIONAL_MOBILE = /^[567]\d{8}$/;

/**
 * Normalizes an Algerian mobile number to E.164 (`+213[567]XXXXXXXX`), or returns null when it isn't one.
 * Accepts the local form `0[567]XXXXXXXX` and the international forms `+213`, `00213` or `213`
 * followed by the number (with or without its leading 0), with spaces, dashes, dots or parentheses.
 */
export function normalizeEgyptianMobile(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const compact = input.trim().replace(/[\s\-.()]/g, '');
  if (!/^\+?\d+$/.test(compact)) return null;

  let national: string;
  if (compact.startsWith('+213')) national = compact.slice(4);
  else if (compact.startsWith('00213')) national = compact.slice(5);
  else if (compact.startsWith('+')) return null;
  else if (compact.startsWith('213') && compact.length >= 12) national = compact.slice(3);
  else if (compact.startsWith('0')) national = compact.slice(1);
  else return null;

  if (national.startsWith('0')) national = national.slice(1);
  return NATIONAL_MOBILE.test(national) ? `+213${national}` : null;
}

export const normalizeAlgerianMobile = normalizeEgyptianMobile;

/** The backend's 400 message for an invalid phone, so both say the same thing. */
export const EGYPTIAN_MOBILE_MESSAGE =
  'Enter an Algerian mobile number, e.g. 0551234567 or +213 551 234 567 (Ooredoo 05, Mobilis 06, Djezzy 07).';

export const PHONE_HINT = 'Algerian mobile, e.g. 055 123 4567';

/** Validation for an optional phone field: empty is fine, anything else must be an Algerian mobile. */
export function phoneError(value: string): string | undefined {
  if (!value.trim()) return undefined;
  return normalizeEgyptianMobile(value) ? undefined : t(EGYPTIAN_MOBILE_MESSAGE);
}

/** "+213 551 234 567" for display; anything else is shown as stored. */
export function formatPhone(e164: string | null | undefined): string {
  if (!e164) return '';
  const match = /^\+213([567]\d{2})(\d{3})(\d{3})$/.exec(e164);
  return match ? `+213 ${match[1]} ${match[2]} ${match[3]}` : e164;
}
