import { NextResponse } from 'next/server'
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  createSessionCookieValue,
  verifyAdminPassword,
} from '@/lib/adminSession'
import { verifyTotp } from '@/lib/totp'
import { checkAndRecordAttempt, getClientIp, resetRateLimit } from '@/lib/rateLimit'

export const runtime = 'nodejs'

const LOGIN_RATE_LIMIT = { maxAttempts: 5, windowMs: 15 * 60 * 1000 }

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  }

  const ip = getClientIp(request)
  const rateLimit = await checkAndRecordAttempt('admin_login', ip, LOGIN_RATE_LIMIT)
  if (!rateLimit.allowed) {
    await delay(400)
    return NextResponse.json(
      { error: 'Too many attempts. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
    )
  }

  const body = await request.json().catch(() => null)
  const password = typeof body?.password === 'string' ? body.password : ''
  const totp = typeof body?.totp === 'string' ? body.totp : ''
  const valid = password.length > 0 && (await verifyAdminPassword(password))

  await delay(400)

  if (!valid) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
  }

  const totpSecret = process.env.ADMIN_TOTP_SECRET
  if (totpSecret) {
    if (!totp) {
      // Password alone is correct, but 2FA is required — don't issue a
      // session yet, just tell the client to ask for the code.
      return NextResponse.json({ requiresTotp: true })
    }
    if (!(await verifyTotp(totpSecret, totp))) {
      return NextResponse.json({ error: 'Invalid code' }, { status: 401 })
    }
  }

  await resetRateLimit('admin_login', ip)

  const response = NextResponse.json({ ok: true })
  response.cookies.set(ADMIN_SESSION_COOKIE, await createSessionCookieValue(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
  })
  return response
}
