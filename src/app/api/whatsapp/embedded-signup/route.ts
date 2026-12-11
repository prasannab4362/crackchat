import { NextResponse } from 'next/server';
import {
  ForbiddenError,
  UnauthorizedError,
  requireRole,
  toErrorResponse,
} from '@/lib/auth/account';
import {
  checkRateLimit,
  rateLimitResponse,
  RATE_LIMITS,
} from '@/lib/rate-limit';
import { getT } from '@/lib/i18n/translate';
import { isNumericMetaId } from '@/lib/whatsapp/waba-pairing';
import {
  EmbeddedSignupError,
  exchangeSignupCode,
  generateRegistrationPin,
} from '@/lib/whatsapp/embedded-signup-server';
import { POST as saveWhatsAppConfig } from '../config/route';

const t = getT('Api');

/**
 * POST /api/whatsapp/embedded-signup  (admin+)
 *
 * Finishes Meta's Embedded Signup popup. The browser sends what the
 * popup returned: the token `code`, plus the `waba_id` and
 * `phone_number_id` it reported. This route
 *
 *   1. exchanges the code for the customer's business token (server to
 *      server, needs the app secret), then
 *   2. hands the result to the same save path as the manual form, so
 *      the number is verified with Meta, the account is subscribed to
 *      webhooks, the number is registered, and the token is stored
 *      encrypted. The response is that route's response, unchanged.
 */
export async function POST(request: Request) {
  try {
    const { supabase, accountId, userId } = await requireRole('admin');

    const limit = checkRateLimit(
      `whatsapp-signup:${userId}`,
      RATE_LIMITS.whatsappAdmin
    );
    if (!limit.success) return rateLimitResponse(limit);

    const body = (await request.json().catch(() => null)) as {
      code?: unknown;
      waba_id?: unknown;
      phone_number_id?: unknown;
    } | null;

    const code = typeof body?.code === 'string' ? body.code.trim() : '';
    if (
      !code ||
      code.length > 2048 ||
      !isNumericMetaId(body?.waba_id) ||
      !isNumericMetaId(body?.phone_number_id)
    ) {
      return NextResponse.json(
        { error: t('whatsappConfig.embeddedSignupInvalid') },
        { status: 400 }
      );
    }

    let accessToken: string;
    try {
      accessToken = await exchangeSignupCode(code);
    } catch (error) {
      if (
        error instanceof EmbeddedSignupError &&
        error.kind === 'not_configured'
      ) {
        return NextResponse.json(
          { error: t('whatsappConfig.embeddedSignupNotConfigured') },
          { status: 503 }
        );
      }
      console.error(
        '[embedded-signup] code exchange failed:',
        error instanceof Error ? error.message : error
      );
      return NextResponse.json(
        { error: t('whatsappConfig.embeddedSignupExchangeFailed') },
        { status: 502 }
      );
    }

    // A number that is already registered keeps its existing two-step
    // PIN: sending a fresh random one would fail that registration.
    const { data: existing } = await supabase
      .from('whatsapp_config')
      .select('phone_number_id, registered_at')
      .eq('account_id', accountId)
      .maybeSingle();
    const alreadyRegistered =
      existing?.phone_number_id === body!.phone_number_id &&
      existing?.registered_at != null;

    return saveWhatsAppConfig(
      new Request(request.url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phone_number_id: body!.phone_number_id,
          waba_id: body!.waba_id,
          access_token: accessToken,
          ...(alreadyRegistered ? {} : { pin: generateRegistrationPin() }),
        }),
      })
    );
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      return toErrorResponse(error);
    }
    console.error('[embedded-signup] unexpected error:', error);
    return NextResponse.json(
      { error: t('common.internalServerError') },
      { status: 500 }
    );
  }
}
