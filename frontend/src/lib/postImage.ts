const MIME_EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

export function isAllowedImageMime(mime: string): boolean {
  return mime in MIME_EXTENSIONS
}

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024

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
