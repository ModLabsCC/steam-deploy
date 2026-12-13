import { afterEach, expect, it, vi } from 'vitest';
import { steamGuardCode } from './steam-guard';

const secret = Buffer.alloc(20).toString('base64');

afterEach(() => {
  vi.useRealTimers();
});

it('generates only after setup, using the current Steam interval', async () => {
  vi.useFakeTimers({ now: 0 });
  const code = steamGuardCode(secret, 'password', '', '');
  expect(await code()).toBe('RYH4D');
  vi.setSystemTime(30_000);
  expect(await code()).toBe('DR2DK');
});

it('waits out a nearly expired code', async () => {
  vi.useFakeTimers({ now: 29_500 });
  const pending = steamGuardCode(secret, 'password', '', '')();
  await vi.advanceTimersByTimeAsync(500);
  expect(await pending).toBe('DR2DK');
});

it('preserves upstream TOTP and configVdf modes', async () => {
  expect(await steamGuardCode('', 'password', 'ABCDE', '')()).toBe('ABCDE');
  expect(await steamGuardCode('', '', '', 'session')()).toBe('');
});

it('rejects invalid and conflicting credentials before installation', () => {
  expect(() => steamGuardCode('!'.repeat(27) + '=', 'password', '', '')).toThrow(
    'Invalid shared_secret',
  );
  expect(() => steamGuardCode(secret, '', '', '')).toThrow('requires password');
  expect(() => steamGuardCode(secret, 'password', 'ABCDE', '')).toThrow('Omit totp');
  expect(() => steamGuardCode(secret, 'password', '', 'session')).toThrow('Omit totp');
});
