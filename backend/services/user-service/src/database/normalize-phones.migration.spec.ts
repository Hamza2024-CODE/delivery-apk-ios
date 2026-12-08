import { QueryRunner } from 'typeorm';
import { NormalizePhones1700000000003 } from './migrations/004-normalize-phones';

describe('NormalizePhones migration', () => {
  it('stores Algerian mobiles as E.164, clears what is not one, and leaves normalized values alone', async () => {
    const rows = [
      { id: 'a', phone: '00213-559-278-434' },
      { id: 'b', phone: '+213661234567' },
      { id: 'c', phone: '+1 555 010 2030' },
      { id: 'd', phone: '0771234567' },
    ];
    const query = jest.fn().mockImplementation(async (sql: string) => (sql.startsWith('SELECT') ? rows : undefined));

    await new NormalizePhones1700000000003().up({ query } as unknown as QueryRunner);

    const updates = query.mock.calls.filter(([sql]) => String(sql).startsWith('UPDATE')).map(([, params]) => params);
    expect(updates).toEqual([
      ['+213559278434', 'a'],
      [null, 'c'],
      ['+213771234567', 'd'],
    ]);
  });
});
