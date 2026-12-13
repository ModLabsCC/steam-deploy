import { generateAuthCode } from 'steam-totp';
import { setTimeout as delay } from 'node:timers/promises';

// Validate before installing the CLI, but generate only after SteamCMD has updated.
export function steamGuardCode(secret: string, password: string, totp: string, configVdf: string) {
  if (!secret) return async () => totp;
  if (totp || configVdf)
    throw new Error('Use shared_secret alone with username and password. Omit totp and configVdf.');
  if (!password) throw new Error('shared_secret requires password.');
  const decoded = Buffer.from(secret, 'base64');
  if (decoded.length !== 20 || decoded.toString('base64') !== secret) {
    throw new Error('Invalid shared_secret. Expected a Base64-encoded 20-byte Steam Guard secret.');
  }

  return async () => {
    const remaining = 30_000 - (Date.now() % 30_000);
    if (remaining < 10_000) await delay(remaining);
    return generateAuthCode(secret);
  };
}
