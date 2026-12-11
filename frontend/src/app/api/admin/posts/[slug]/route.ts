import { NextResponse } from 'next/server'
import { guardAdminMutation } from '@/lib/adminGuard'
import { checkAndRecordAttempt, getClientIp } from '@/lib/rateLimit'
import { commitFiles, getFile } from '@/lib/github'
import { blogFilePath, buildMdxFile, isValidSlug, readPostLocales, type PostLocaleInput } from '@/lib/postFile'

export const runtime = 'nodejs'

const MUTATION_RATE_LIMIT = { maxAttempts: 30, windowMs: 60 * 60 * 1000 }

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!isValidSlug(slug)) {
    return NextResponse.json({ error: 'Invalid slug' }, { status: 400 })
  }

  const locales = readPostLocales(slug)
  if (Object.keys(locales).length === 0) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }

  return NextResponse.json({ slug, locales })
}

export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const unauthorized = await guardAdminMutation(request)
  if (unauthorized) return unauthorized

  const { slug } = await params
  if (!isValidSlug(slug)) {
    return NextResponse.json({ error: 'Invalid slug' }, { status: 400 })
  }

  const rateLimit = await checkAndRecordAttempt('admin_mutation', getClientIp(request), MUTATION_RATE_LIMIT)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many changes. Slow down.' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
    )
  }

  const body = await request.json().catch(() => null)
  const locales = body?.locales as Record<string, PostLocaleInput> | undefined
  if (!locales || !locales.en) {
    return NextResponse.json({ error: 'English content is required.' }, { status: 400 })
  }

  const files: { path: string; content: string; sha?: string }[] = []
  for (const [locale, data] of Object.entries(locales)) {
    const repoPath = blogFilePath(locale, slug)
    try {
      const existing = await getFile(repoPath)
      files.push({ path: repoPath, content: buildMdxFile(data), sha: existing?.sha })
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub read failed' }, { status: 502 })
    }
  }

  try {
    await commitFiles(files, `content: update blog post "${slug}"`)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'GitHub commit failed'
    const isConflict = message.includes('409') || message.includes('422')
    return NextResponse.json(
      { error: isConflict ? 'This file changed on GitHub since you loaded it. Reload and try again.' : message },
      { status: isConflict ? 409 : 502 },
    )
  }

  return NextResponse.json({ ok: true, slug })
}
