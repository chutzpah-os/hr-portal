import { NextResponse } from 'next/server'
import { guardAdminMutation } from '@/lib/adminGuard'
import { checkAndRecordAttempt, getClientIp } from '@/lib/rateLimit'
import { commitFiles, getFile } from '@/lib/github'
import { blogFilePath, buildMdxFile, isValidSlug, type PostLocaleInput } from '@/lib/postFile'

export const runtime = 'nodejs'

const MUTATION_RATE_LIMIT = { maxAttempts: 30, windowMs: 60 * 60 * 1000 }

export async function POST(request: Request) {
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
  const slug = typeof body?.slug === 'string' ? body.slug : ''
  const locales = body?.locales as Record<string, PostLocaleInput> | undefined

  if (!isValidSlug(slug)) {
    return NextResponse.json({ error: 'Invalid slug — lowercase letters, numbers and hyphens only.' }, { status: 400 })
  }
  if (!locales || !locales.en) {
    return NextResponse.json({ error: 'English content is required.' }, { status: 400 })
  }

  try {
    const existing = await getFile(blogFilePath('en', slug))
    if (existing) {
      return NextResponse.json({ error: `A post with slug "${slug}" already exists.` }, { status: 409 })
    }
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub read failed' }, { status: 502 })
  }

  const files = Object.entries(locales).map(([locale, data]) => ({
    path: blogFilePath(locale, slug),
    content: buildMdxFile(data),
  }))

  try {
    await commitFiles(files, `content: add blog post "${slug}"`)
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub commit failed' }, { status: 502 })
  }

  return NextResponse.json({ ok: true, slug })
}
