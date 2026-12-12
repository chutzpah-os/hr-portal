// Extracts a YouTube video id from any of the common URL shapes (watch,
// youtu.be, shorts, embed) or a bare id typed directly. Returns null for
// anything unrecognized rather than guessing.
export function extractYoutubeId(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null
  if (/^[A-Za-z0-9_-]{6,15}$/.test(trimmed) && !trimmed.includes('.')) return trimmed

  try {
    const url = new URL(trimmed)
    const host = url.hostname.replace(/^www\./, '')
    if (host === 'youtu.be') return url.pathname.slice(1).split('/')[0] || null
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (url.pathname === '/watch') return url.searchParams.get('v')
      const shorts = url.pathname.match(/^\/shorts\/([^/]+)/)
      if (shorts) return shorts[1]
      const embed = url.pathname.match(/^\/embed\/([^/]+)/)
      if (embed) return embed[1]
    }
  } catch {
    return null
  }
  return null
}
