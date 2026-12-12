import sharp from 'sharp'

const MIME_EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

export function isAllowedImageMime(mime: string): boolean {
  return mime in MIME_EXTENSIONS
}

// Raw-upload ceiling, checked before any processing happens.
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024

// Every processed image is brought under this before it's committed to the
// repo, regardless of how large the original upload was.
export const MAX_OUTPUT_BYTES = 1 * 1024 * 1024
const MAX_DIMENSION = 2000

async function encode(buffer: Buffer, mime: string, quality: number): Promise<Buffer> {
  let image = sharp(buffer).rotate()
  const metadata = await image.metadata()
  if ((metadata.width ?? 0) > MAX_DIMENSION || (metadata.height ?? 0) > MAX_DIMENSION) {
    image = image.resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: 'inside', withoutEnlargement: true })
  }
  if (mime === 'image/png') return image.png({ quality, palette: true, compressionLevel: 9 }).toBuffer()
  if (mime === 'image/webp') return image.webp({ quality }).toBuffer()
  return image.jpeg({ quality, mozjpeg: true }).toBuffer()
}

// Resizes down to a sane max dimension and re-compresses until the result
// fits under MAX_OUTPUT_BYTES (stepping quality down), so a multi-MB photo
// straight off a phone still lands as a small file in the repo. Animated
// GIFs are left untouched — re-encoding would drop the animation.
export async function compressImage(buffer: Buffer, mime: string): Promise<Buffer> {
  if (mime === 'image/gif') return buffer

  let quality = 82
  let output = await encode(buffer, mime, quality)
  while (output.length > MAX_OUTPUT_BYTES && quality > 35) {
    quality -= 15
    output = await encode(buffer, mime, quality)
  }
  return output
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 8)
}

// Repo path (relative to repo root — this is a monorepo).
export function buildImageRepoPath(slugHint: string, mime: string): string {
  const ext = MIME_EXTENSIONS[mime]
  const safeSlug = slugHint.replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'post'
  return `frontend/public/images/blog/${safeSlug}-${Date.now()}-${randomSuffix()}.${ext}`
}

// Public URL the browser actually fetches — strips the "frontend/public" prefix
// Next.js serves everything under frontend/public/ at the site root.
export function publicPathForRepoPath(repoPath: string): string {
  return repoPath.replace(/^frontend\/public/, '')
}
