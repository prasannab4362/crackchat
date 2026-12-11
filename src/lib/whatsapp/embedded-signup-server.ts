// ============================================================
// Embedded Signup (v4) — server side.
//
// After the popup, Meta gives the browser a short-lived code (valid
// ~5 minutes). It must be exchanged for the customer's business token
// from the server, because the exchange needs the app secret.
// ============================================================

import { randomInt } from 'node:crypto';
import { META_API_BASE } from './meta-api';
import { parseAppSecrets } from './webhook-signature';

export type SignupExchangeFailure = 'not_configured' | 'exchange_failed';

export class EmbeddedSignupError extends Error {
  constructor(
    readonly kind: SignupExchangeFailure,
    message: string
  ) {
    super(message);
    this.name = 'EmbeddedSignupError';
  }
}

/**
 * Exchange the popup's code for a business token.
 *
 * `META_APP_SECRET` may list several secrets (one per Meta app), so each
 * is tried in turn; the app id is paired with the one that works.
 * The code is single-use, but a wrong secret is rejected before the
 * code is consumed, so trying the next secret is safe.
 */
export async function exchangeSignupCode(
  code: string,
  options: {
    fetchImpl?: typeof fetch;
    appId?: string | undefined;
    appSecrets?: string | undefined;
  } = {}
): Promise<string> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const appId = (options.appId ?? process.env.META_APP_ID ?? '').trim();
  const secrets = parseAppSecrets(
    options.appSecrets ?? process.env.META_APP_SECRET
  );
  if (!appId || secrets.length === 0) {
    throw new EmbeddedSignupError(
      'not_configured',
      'META_APP_ID and META_APP_SECRET must both be set.'
    );
  }

  let lastReason = 'no response';
  for (const secret of secrets) {
    const url = new URL(`${META_API_BASE}/oauth/access_token`);
    url.searchParams.set('client_id', appId);
    url.searchParams.set('client_secret', secret);
    url.searchParams.set('code', code);

    let response: Response;
    try {
      response = await fetchImpl(url, { method: 'GET', cache: 'no-store' });
    } catch (error) {
      lastReason = error instanceof Error ? error.message : 'network error';
      continue;
    }
    const body = (await response.json().catch(() => null)) as {
      access_token?: unknown;
      error?: { message?: unknown };
    } | null;

    if (
      response.ok &&
      typeof body?.access_token === 'string' &&
      body.access_token
    ) {
      return body.access_token;
    }
    lastReason =
      typeof body?.error?.message === 'string'
        ? body.error.message
        : `HTTP ${response.status}`;
  }
  throw new EmbeddedSignupError('exchange_failed', lastReason);
}

/**
 * Meta requires a 6-digit two-step verification PIN when a number is
 * registered for Cloud API. The customer never types one in this flow,
 * so generate it from a CSPRNG. It can be reset in WhatsApp Manager.
 */
export function generateRegistrationPin(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}
