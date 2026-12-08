import { plainToInstance } from 'class-transformer';
import { IsOptional, validate } from 'class-validator';
import { EgyptianMobile, normalizeEgyptianMobile } from './egyptian-mobile';

/**
 * The shared case table (#152). The customer, driver and restaurant apps copy this table into their
 * own phone tests, so frontend and backend agree on every input.
 */
export const EGYPTIAN_MOBILE_CASES: [input: string, expected: string | null][] = [
  // Accepted forms of the same number, all stored identically.
  ['0559278434', '+213559278434'],
  ['+213 559278434', '+213559278434'],
  ['+213559278434', '+213559278434'],
  ['00213-559-278-434', '+213559278434'],
  ['213559278434', '+213559278434'],
  ['+213 0559278434', '+213559278434'],
  [' 055 927 8434 ', '+213559278434'],
  ['(055) 927-8434', '+213559278434'],
  // Every Algerian mobile network prefix (05 Ooredoo, 06 Mobilis, 07 Djezzy).
  ['0661234567', '+213661234567'],
  ['0771234567', '+213771234567'],
  ['0551234567', '+213551234567'],
  // Rejected.
  ['055927843', null], // too short
  ['0811234567', null], // 08 is not a mobile network
  ['0211234567', null], // Algiers landline
  ['0551', null], // too short
  ['05592784341', null], // too long
  ['+20 101 234 5678', null], // another country
  ['+1 555 010 2030', null],
  ['+44 7700 900123', null],
  ['559278434', null], // no country code and no leading 0
  ['05O9278434', null], // letter O instead of zero
  ['', null],
];

describe('normalizeEgyptianMobile', () => {
  it.each(EGYPTIAN_MOBILE_CASES)('%j → %j', (input, expected) => {
    expect(normalizeEgyptianMobile(input)).toBe(expected);
  });

  it('rejects non-strings', () => {
    expect(normalizeEgyptianMobile(559278434)).toBeNull();
    expect(normalizeEgyptianMobile(null)).toBeNull();
  });
});

class Profile {
  @IsOptional()
  @EgyptianMobile()
  phone?: string;
}

describe('@EgyptianMobile()', () => {
  it('stores valid numbers normalized', async () => {
    const dto = plainToInstance(Profile, { phone: '00213-559-278-434' });
    expect(await validate(dto)).toEqual([]);
    expect(dto.phone).toBe('+213559278434');
  });

  it('rejects invalid numbers with a clear message, keeping what was sent', async () => {
    const dto = plainToInstance(Profile, { phone: '0211234567' });
    const errors = await validate(dto);
    expect(errors.map((error) => error.property)).toEqual(['phone']);
    expect(Object.values(errors[0].constraints ?? {})[0]).toContain('Algerian mobile number');
    expect(dto.phone).toBe('0211234567');
  });

  it('treats a blank value as no phone (clears it on update)', async () => {
    const dto = plainToInstance(Profile, { phone: '   ' });
    expect(await validate(dto)).toEqual([]);
    expect(dto.phone).toBeNull();
  });

  it('leaves the field optional', async () => {
    expect(await validate(plainToInstance(Profile, {}))).toEqual([]);
  });
});
