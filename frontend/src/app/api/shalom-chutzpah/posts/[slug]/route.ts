import { NextResponse } from 'next/server'
import { guardAdminMutation } from '@/lib/adminGuard'
import { checkAndRecordAttempt, getClientIp } from '@/lib/rateLimit'
import { commitFiles, deleteFiles, getFile } from '@/lib/github'
import { blogFilePath, buildMdxFile, isValidSlug, readPostLocales, type PostLocaleInput } from '@/lib/postFile'
import { getAvailableBlogLangs } from '@/lib/blog'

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

  const { slug: oldSlug } = await params
  if (!isValidSlug(oldSlug)) {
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
  const newSlug = typeof body?.slug === 'string' && body.slug ? body.slug : oldSlug

  if (!isValidSlug(newSlug)) {
    return NextResponse.json({ error: 'Invalid slug — lowercase letters, numbers and hyphens only.' }, { status: 400 })
  }
  if (!locales || !locales.en) {
    return NextResponse.json({ error: 'English content is required.' }, { status: 400 })
  }

  const renaming = newSlug !== oldSlug

  if (renaming) {
    try {
      const collision = await getFile(blogFilePath('en', newSlug))
      if (collision) {
        return NextResponse.json({ error: `A post with slug "${newSlug}" already exists.` }, { status: 409 })
      }
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub read failed' }, { status: 502 })
    }
  }

  const files: { path: string; content: string; sha?: string }[] = []
  for (const [locale, data] of Object.entries(locales)) {
    const repoPath = blogFilePath(locale, newSlug)
    try {
      // When renaming, the new path never already exists (checked above for en;
      // other locales just didn't exist at this path either), so no sha is needed.
      const existing = renaming ? null : await getFile(repoPath)
      files.push({ path: repoPath, content: buildMdxFile(data), sha: existing?.sha })
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub read failed' }, { status: 502 })
    }
  }

  try {
    await commitFiles(files, renaming ? `content: rename blog post "${oldSlug}" to "${newSlug}"` : `content: update blog post "${oldSlug}"`)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'GitHub commit failed'
    const isConflict = message.includes('409') || message.includes('422')
    return NextResponse.json(
      { error: isConflict ? 'This file changed on GitHub since you loaded it. Reload and try again.' : message },
      { status: isConflict ? 409 : 502 },
    )
  }

  if (renaming) {
    const oldFiles: { path: string; sha: string }[] = []
    for (const lang of getAvailableBlogLangs()) {
      const oldPath = blogFilePath(lang, oldSlug)
      try {
        const existing = await getFile(oldPath)
        if (existing) oldFiles.push({ path: oldPath, sha: existing.sha })
      } catch {
        // best-effort cleanup — the new files already committed successfully
      }
    }
    if (oldFiles.length > 0) {
      try {
        await deleteFiles(oldFiles, `content: remove old path for renamed post "${oldSlug}" -> "${newSlug}"`)
      } catch (err) {
        return NextResponse.json({
          ok: true,
          slug: newSlug,
          warning: `Renamed, but failed to delete the old files at "${oldSlug}": ${err instanceof Error ? err.message : 'unknown error'}`,
        })
      }
    }
  }

  return NextResponse.json({ ok: true, slug: newSlug })
}

export async function DELETE(request: Request, { params }: { params: Promise<{ slug: string }> }) {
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

  const files: { path: string; sha: string }[] = []
  for (const lang of getAvailableBlogLangs()) {
    const repoPath = blogFilePath(lang, slug)
    try {
      const existing = await getFile(repoPath)
      if (existing) files.push({ path: repoPath, sha: existing.sha })
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub read failed' }, { status: 502 })
    }
  }

  if (files.length === 0) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 })
  }

  try {
    await deleteFiles(files, `content: delete blog post "${slug}"`)
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub delete failed' }, { status: 502 })
  }

  return NextResponse.json({ ok: true, slug })
}
