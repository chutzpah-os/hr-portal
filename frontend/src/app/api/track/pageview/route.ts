import { NextResponse } from 'next/server'
import { firestoreCollection } from '@/lib/firebaseAdmin'
import { sha256Hex } from '@/lib/adminSession'
import { checkAndRecordAttempt, getClientIp } from '@/lib/rateLimit'
import { routing } from '@/i18n/routing'

export const runtime = 'nodejs'

const RATE_LIMIT = { maxAttempts: 120, windowMs: 60 * 1000 }

// Visitor id rotates daily and is never derived from anything reversible to
// the real IP alone — it's salted with ADMIN_SESSION_SECRET (already a
// server-only secret used for session signing) so it can't be recomputed
// outside this server, and it naturally stops correlating across days.
function todayUtc(): string {
  return new Date().toISOString().slice(0, 10)
}

export async function POST(request: Request) {
  const rateLimit = await checkAndRecordAttempt('pageview', getClientIp(request), RATE_LIMIT)
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } })
  }

  const body = await request.json().catch(() => null)
  const path = typeof body?.path === 'string' ? body.path : ''
  const locale = typeof body?.locale === 'string' ? body.locale : ''

  if (!path.startsWith('/') || path.length > 200) {
    return NextResponse.json({ error: 'Invalid path' }, { status: 400 })
  }
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    return NextResponse.json({ error: 'Invalid locale' }, { status: 400 })
  }

  const day = todayUtc()
  const salt = process.env.ADMIN_SESSION_SECRET ?? 'pageview-fallback-salt'
  const visitorHash = await sha256Hex(`${getClientIp(request)}|${day}|${salt}`)

  await Promise.all([
    firestoreCollection('page_views').add({ path, locale, day, createdAt: new Date().toISOString() }),
    firestoreCollection('unique_visitors').doc(`${day}__${visitorHash}`).set({ day, visitorHash, lastSeen: new Date().toISOString() }, { merge: true }),
  ])

  return new NextResponse(null, { status: 204 })
}
