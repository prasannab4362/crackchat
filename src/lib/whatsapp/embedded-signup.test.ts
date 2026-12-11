import { describe, expect, it } from 'vitest';
import { isFacebookOrigin, parseSignupMessage } from './embedded-signup';

const FB = 'https://www.facebook.com';
const finish = {
  type: 'WA_EMBEDDED_SIGNUP',
  event: 'FINISH',
  data: { phone_number_id: '106540352242922', waba_id: '524126980791429' },
};

describe('isFacebookOrigin', () => {
  it.each([
    'https://www.facebook.com',
    'https://web.facebook.com',
    'https://facebook.com',
  ])('accepts %s', (origin) => expect(isFacebookOrigin(origin)).toBe(true));

  it.each([
    'https://evilfacebook.com',
    'https://facebook.com.evil.example',
    'http://www.facebook.com',
    'https://example.com',
    'not a url',
    '',
  ])('rejects %j', (origin) => expect(isFacebookOrigin(origin)).toBe(false));
});

describe('parseSignupMessage', () => {
  it('reads a finished signup sent as a JSON string', () => {
    expect(parseSignupMessage(FB, JSON.stringify(finish))).toEqual({
      kind: 'finish',
      phoneNumberId: '106540352242922',
      wabaId: '524126980791429',
    });
  });

  it('reads a finished signup sent as an object', () => {
    expect(parseSignupMessage(FB, finish)).toMatchObject({ kind: 'finish' });
  });

  it('ignores messages from other origins', () => {
    expect(parseSignupMessage('https://evilfacebook.com', finish)).toBeNull();
  });

  it('ignores unrelated or malformed messages', () => {
    expect(parseSignupMessage(FB, 'hello')).toBeNull();
    expect(parseSignupMessage(FB, null)).toBeNull();
    expect(
      parseSignupMessage(FB, { type: 'OTHER', event: 'FINISH' })
    ).toBeNull();
    expect(parseSignupMessage(FB, { type: 'WA_EMBEDDED_SIGNUP' })).toBeNull();
  });

  it('refuses a finish without numeric ids', () => {
    const bad = {
      ...finish,
      data: { phone_number_id: '+91 90000', waba_id: '1' },
    };
    expect(parseSignupMessage(FB, bad)).toMatchObject({ kind: 'error' });
    expect(parseSignupMessage(FB, { ...finish, data: {} })).toMatchObject({
      kind: 'error',
    });
  });

  it('reports a cancel with the step the customer left on', () => {
    expect(
      parseSignupMessage(FB, {
        type: 'WA_EMBEDDED_SIGNUP',
        event: 'CANCEL',
        data: { current_step: 'PHONE_NUMBER_SETUP' },
      })
    ).toEqual({ kind: 'cancel', step: 'PHONE_NUMBER_SETUP' });
  });

  it('reports an error with its code', () => {
    expect(
      parseSignupMessage(FB, {
        type: 'WA_EMBEDDED_SIGNUP',
        event: 'ERROR',
        data: { error_message: 'Name rejected', error_code: 524126 },
      })
    ).toEqual({ kind: 'error', message: 'Name rejected', code: 524126 });
  });

  it('flags business-app onboarding as unsupported', () => {
    expect(
      parseSignupMessage(FB, {
        type: 'WA_EMBEDDED_SIGNUP',
        event: 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING',
        data: {},
      })
    ).toEqual({
      kind: 'unsupported',
      event: 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING',
    });
  });
});
