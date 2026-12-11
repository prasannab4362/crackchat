// ============================================================
// Embedded Signup (v4) — browser-safe helpers shared with the server.
//
// Meta's popup reports the new customer's ids through a `message`
// event on the opener window, and hands the token code to the
// `FB.login` callback. These helpers decide which events to trust and
// what they mean. No network, no React, so they are unit-tested.
// ============================================================

import { isNumericMetaId } from './waba-pairing';

/** Graph API version for the browser SDK (`FB.init`). */
export const FB_SDK_VERSION = 'v27.0';

export type SignupMessage =
  | { kind: 'finish'; phoneNumberId: string; wabaId: string }
  | { kind: 'cancel'; step: string | null }
  | { kind: 'error'; message: string; code: number | null }
  /** Customer onboarded an existing WhatsApp Business app number. */
  | { kind: 'unsupported'; event: string };

/**
 * True only for facebook.com and its subdomains. Meta's own sample
 * uses `origin.endsWith('facebook.com')`, which also accepts
 * `evilfacebook.com`; a spoofed message could then plant someone
 * else's phone number id in the request.
 */
export function isFacebookOrigin(origin: string): boolean {
  try {
    const { protocol, hostname } = new URL(origin);
    return (
      protocol === 'https:' &&
      (hostname === 'facebook.com' || hostname.endsWith('.facebook.com'))
    );
  } catch {
    return false;
  }
}

/**
 * Interpret one `message` event. Returns null for anything that is not
 * an Embedded Signup event from Facebook (other widgets post messages
 * too), so callers can ignore it.
 */
export function parseSignupMessage(
  origin: string,
  raw: unknown
): SignupMessage | null {
  if (!isFacebookOrigin(origin)) return null;

  let data: unknown = raw;
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (typeof data !== 'object' || data === null) return null;

  const message = data as {
    type?: unknown;
    event?: unknown;
    data?: Record<string, unknown> | null;
  };
  if (message.type !== 'WA_EMBEDDED_SIGNUP') return null;

  const payload = message.data ?? {};
  switch (message.event) {
    case 'FINISH': {
      const phoneNumberId = payload.phone_number_id;
      const wabaId = payload.waba_id;
      if (!isNumericMetaId(phoneNumberId) || !isNumericMetaId(wabaId)) {
        return {
          kind: 'error',
          message: 'Meta did not return a phone number and account id.',
          code: null,
        };
      }
      return { kind: 'finish', phoneNumberId, wabaId };
    }
    case 'CANCEL':
      return {
        kind: 'cancel',
        step:
          typeof payload.current_step === 'string'
            ? payload.current_step
            : null,
      };
    case 'ERROR':
      return {
        kind: 'error',
        message:
          typeof payload.error_message === 'string'
            ? payload.error_message
            : '',
        code:
          typeof payload.error_code === 'number' ? payload.error_code : null,
      };
    default:
      return typeof message.event === 'string'
        ? { kind: 'unsupported', event: message.event }
        : null;
  }
}
