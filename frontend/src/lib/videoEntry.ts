// Shared shape for a single embedded video (YouTube or Instagram) attached to
// a blog post, with an optional per-video title. Frontmatter may still hold
// the older plain-string-array format (pre-dating the title field) — this
// normalizer accepts both and always returns the object form.
export interface VideoEntry {
  url: string
  title?: string
}

export function normalizeVideoEntries(raw: unknown): VideoEntry[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item): VideoEntry | null => {
      if (typeof item === 'string') {
        const url = item.trim()
        return url ? { url } : null
      }
      if (item && typeof item === 'object') {
        const obj = item as Record<string, unknown>
        if (typeof obj.url !== 'string') return null
        const url = obj.url.trim()
        if (!url) return null
        const title = typeof obj.title === 'string' && obj.title.trim() ? obj.title.trim() : undefined
        return { url, ...(title ? { title } : {}) }
      }
      return null
    })
    .filter((v): v is VideoEntry => v !== null)
}
