// Builds an embeddable iframe src from any common Instagram post/reel/IGTV
// URL shape, or returns null for anything unrecognized. Mirrors youtube.ts's
// extractYoutubeId in spirit, but Instagram's embed endpoint needs the full
// content-type segment (p/reel/tv), not just a bare id, so this returns the
// ready-to-use embed URL instead of an id.
export function extractInstagramEmbedUrl(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  try {
    const url = new URL(trimmed)
    const host = url.hostname.replace(/^www\./, '')
    if (host !== 'instagram.com') return null

    const match = url.pathname.match(/^\/(p|reel|reels|tv)\/([^/]+)/)
    if (!match) return null
    const [, type, shortcode] = match
    const normalizedType = type === 'reels' ? 'reel' : type
    return `https://www.instagram.com/${normalizedType}/${shortcode}/embed`
  } catch {
    return null
  }
}
