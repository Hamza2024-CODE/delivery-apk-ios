import { Transform } from 'class-transformer';
import { registerDecorator, ValidationOptions } from 'class-validator';

/** Algerian mobile networks: 05 Ooredoo, 06 Mobilis, 07 Djezzy. */
const NATIONAL_MOBILE = /^[567]\d{8}$/;

/**
 * Normalizes an Algerian mobile number to E.164 (`+213[567]XXXXXXXX`), or returns null when it
 * isn't one. Accepts the local form `0[567]XXXXXXXX` and the international forms `+213`, `00213`
 * or `213` followed by the number (with or without its leading 0), with spaces, dashes, dots or
 * parentheses. Landlines, other countries and wrong lengths are rejected.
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

export const EGYPTIAN_MOBILE_MESSAGE =
  'Enter an Algerian mobile number, e.g. 0551234567 or +213 551 234 567 (Ooredoo 05, Mobilis 06, Djezzy 07).';

export const ALGERIAN_MOBILE_MESSAGE = EGYPTIAN_MOBILE_MESSAGE;

/**
 * Validates an Algerian mobile number and stores it normalized to E.164. Invalid input is kept as
 * sent, so the validation error (400) reports it instead of silently dropping it.
 */
export function EgyptianMobile(options?: ValidationOptions): PropertyDecorator {
  return (target: object, propertyKey: string | symbol) => {
    // A blank value means "no phone" (clears it on update); @IsOptional() then skips validation.
    Transform(({ value }) => (typeof value === 'string' && value.trim() === '' ? null : (normalizeEgyptianMobile(value) ?? value)))(
      target,
      propertyKey,
    );
    registerDecorator({
      name: 'isAlgerianMobile',
      target: target.constructor,
      propertyName: propertyKey as string,
      options: { message: EGYPTIAN_MOBILE_MESSAGE, ...options },
      validator: {
        validate: (value: unknown) => normalizeEgyptianMobile(value) === value,
      },
    });
  };
}

export const AlgerianMobile = EgyptianMobile;
