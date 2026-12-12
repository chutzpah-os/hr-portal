import { NextResponse } from 'next/server'
import { guardAdminMutation } from '@/lib/adminGuard'
import { checkAndRecordAttempt, getClientIp } from '@/lib/rateLimit'
import { MESSAGE_LOCALES, updateNamespaceAcrossLocales, type MessageLocale } from '@/lib/messagesJson'

export const runtime = 'nodejs'

const MUTATION_RATE_LIMIT = { maxAttempts: 30, windowMs: 60 * 60 * 1000 }
const NAMESPACE = 'home'

function isStringRecord(v: unknown): v is Record<string, string> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false
  return Object.values(v).every((x) => typeof x === 'string')
}

export async function PUT(request: Request) {
  const unauthorized = await guardAdminMutation(request)
  if (unauthorized) return unauthorized

  const rateLimit = await checkAndRecordAttempt('admin_mutation', getClientIp(request), MUTATION_RATE_LIMIT)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many changes. Slow down.' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
    )
  }

  const body = await request.json().catch(() => null)
  const locales = body?.locales as Record<string, unknown> | undefined
  if (!locales || !isStringRecord(locales.en)) {
    return NextResponse.json({ error: 'English text is required.' }, { status: 400 })
  }

  const perLocale: Partial<Record<MessageLocale, Record<string, string>>> = {}
  for (const locale of MESSAGE_LOCALES) {
    const value = locales[locale]
    if (value === undefined) continue
    if (!isStringRecord(value)) {
      return NextResponse.json({ error: `Invalid text payload for locale "${locale}".` }, { status: 400 })
    }
    perLocale[locale] = value
  }

  try {
    await updateNamespaceAcrossLocales(NAMESPACE, perLocale, 'content: update home page text')
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub commit failed' }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
