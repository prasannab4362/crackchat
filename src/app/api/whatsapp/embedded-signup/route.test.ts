import { beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from './route'

const h = vi.hoisted(() => ({
  role: vi.fn(),
  exchange: vi.fn(),
  save: vi.fn(),
  existing: vi.fn(),
}))
vi.mock('@/lib/auth/account', () => {
  class UnauthorizedError extends Error {}
  class ForbiddenError extends Error {}
  return {
    requireRole: h.role,
    UnauthorizedError,
    ForbiddenError,
    toErrorResponse: () => new Response(null, { status: 403 }),
  }
})
vi.mock('@/lib/whatsapp/embedded-signup-server', async (original) => ({
  ...(await original<typeof import('@/lib/whatsapp/embedded-signup-server')>()),
  exchangeSignupCode: h.exchange,
}))
vi.mock('../config/route', () => ({ POST: h.save }))

const call = (body: unknown) =>
  POST(
    new Request('https://app.example/api/whatsapp/embedded-signup', {
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  )
const valid = { code: 'abc', waba_id: '111', phone_number_id: '222' }

beforeEach(() => {
  vi.resetAllMocks()
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    maybeSingle: h.existing,
  }
  h.role.mockResolvedValue({
    userId: `user-${Math.random()}`,
    accountId: 'acct',
    supabase: { from: () => query },
  })
  h.existing.mockResolvedValue({ data: null })
  h.exchange.mockResolvedValue('BIZ_TOKEN')
  h.save.mockResolvedValue(Response.json({ success: true }))
})

describe('POST /api/whatsapp/embedded-signup', () => {
  it('rejects bad input without calling Meta', async () => {
    for (const body of [
      {},
      { ...valid, code: '' },
      { ...valid, waba_id: 'abc' },
      { ...valid, phone_number_id: '+91 90000' },
      'not json',
    ]) {
      expect((await call(body)).status).toBe(400)
    }
    expect(h.exchange).not.toHaveBeenCalled()
    expect(h.save).not.toHaveBeenCalled()
  })

  it('exchanges the code and saves through the config route with a PIN', async () => {
    const res = await call(valid)
    expect(res.status).toBe(200)
    expect(h.exchange).toHaveBeenCalledWith('abc')
    const forwarded = await (h.save.mock.calls[0][0] as Request).json()
    expect(forwarded).toMatchObject({
      phone_number_id: '222',
      waba_id: '111',
      access_token: 'BIZ_TOKEN',
    })
    expect(forwarded.pin).toMatch(/^\d{6}$/)
  })

  it('keeps the existing PIN when the same number is already registered', async () => {
    h.existing.mockResolvedValue({
      data: { phone_number_id: '222', registered_at: '2026-01-01T00:00:00Z' },
    })
    await call(valid)
    const forwarded = await (h.save.mock.calls[0][0] as Request).json()
    expect(forwarded).not.toHaveProperty('pin')
  })

  it('returns 502 when Meta rejects the code', async () => {
    const { EmbeddedSignupError } = await import('@/lib/whatsapp/embedded-signup-server')
    h.exchange.mockRejectedValue(new EmbeddedSignupError('exchange_failed', 'expired'))
    expect((await call(valid)).status).toBe(502)
    expect(h.save).not.toHaveBeenCalled()
  })

  it('returns 503 when the server has no Meta app configured', async () => {
    const { EmbeddedSignupError } = await import('@/lib/whatsapp/embedded-signup-server')
    h.exchange.mockRejectedValue(new EmbeddedSignupError('not_configured', 'unset'))
    expect((await call(valid)).status).toBe(503)
  })
})
