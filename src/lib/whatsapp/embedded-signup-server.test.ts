import { describe, expect, it, vi } from 'vitest';
import {
  EmbeddedSignupError,
  exchangeSignupCode,
  generateRegistrationPin,
} from './embedded-signup-server';

const ok = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

describe('exchangeSignupCode', () => {
  it('returns the business token and sends the code, app id and secret', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(ok({ access_token: 'BIZ_TOKEN' }));
    const token = await exchangeSignupCode('the-code', {
      fetchImpl,
      appId: '123',
      appSecrets: 'secret-a',
    });
    expect(token).toBe('BIZ_TOKEN');
    const url = new URL(String(fetchImpl.mock.calls[0][0]));
    expect(url.pathname).toMatch(/\/oauth\/access_token$/);
    expect(url.searchParams.get('client_id')).toBe('123');
    expect(url.searchParams.get('client_secret')).toBe('secret-a');
    expect(url.searchParams.get('code')).toBe('the-code');
  });

  it('tries the next secret when the first is rejected', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(ok({ error: { message: 'bad secret' } }, 400))
      .mockResolvedValueOnce(ok({ access_token: 'GOOD' }));
    await expect(
      exchangeSignupCode('c', {
        fetchImpl,
        appId: '1',
        appSecrets: 'wrong, right',
      })
    ).resolves.toBe('GOOD');
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it('fails with the reason from Meta when every secret is rejected', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(ok({ error: { message: 'Code has expired' } }, 400));
    await expect(
      exchangeSignupCode('c', { fetchImpl, appId: '1', appSecrets: 's' })
    ).rejects.toMatchObject({
      kind: 'exchange_failed',
      message: 'Code has expired',
    });
  });

  it('fails cleanly on a network error', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error('offline'));
    await expect(
      exchangeSignupCode('c', { fetchImpl, appId: '1', appSecrets: 's' })
    ).rejects.toMatchObject({ kind: 'exchange_failed', message: 'offline' });
  });

  it('reports a missing app id or secret as not configured', async () => {
    const fetchImpl = vi.fn();
    for (const options of [
      { appId: '', appSecrets: 's' },
      { appId: '1', appSecrets: '' },
    ]) {
      await expect(
        exchangeSignupCode('c', { fetchImpl, ...options })
      ).rejects.toBeInstanceOf(EmbeddedSignupError);
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('generateRegistrationPin', () => {
  it('always returns exactly six digits', () => {
    for (let i = 0; i < 200; i++) {
      expect(generateRegistrationPin()).toMatch(/^\d{6}$/);
    }
  });
});
