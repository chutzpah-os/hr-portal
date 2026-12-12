import { NextResponse } from 'next/server'
import { guardAdminMutation } from '@/lib/adminGuard'
import { checkAndRecordAttempt, getClientIp } from '@/lib/rateLimit'
import { commitBinaryFile } from '@/lib/github'
import { buildImageRepoPath, compressImage, isAllowedImageMime, publicPathForRepoPath, MAX_IMAGE_BYTES } from '@/lib/postImage'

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
  const mime = typeof body?.mime === 'string' ? body.mime : ''
  const dataBase64 = typeof body?.dataBase64 === 'string' ? body.dataBase64 : ''
  const slugHint = typeof body?.slugHint === 'string' ? body.slugHint : 'post'

  if (!isAllowedImageMime(mime)) {
    return NextResponse.json({ error: 'Unsupported image type. Use PNG, JPEG, WebP or GIF.' }, { status: 400 })
  }
  if (!dataBase64) {
    return NextResponse.json({ error: 'No image data received.' }, { status: 400 })
  }
  // base64 is ~4/3 the size of the original bytes.
  if (dataBase64.length * 0.75 > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: 'Image is too large (max 8MB).' }, { status: 400 })
  }

  let compressedBase64: string
  try {
    const compressed = await compressImage(Buffer.from(dataBase64, 'base64'), mime)
    compressedBase64 = compressed.toString('base64')
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Could not process this image.' }, { status: 400 })
  }

  const repoPath = buildImageRepoPath(slugHint, mime)
  try {
    await commitBinaryFile(repoPath, compressedBase64, `content: upload blog image for "${slugHint}"`)
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub upload failed' }, { status: 502 })
  }

  return NextResponse.json({ path: publicPathForRepoPath(repoPath) })
}
