import { getConsent } from './consent'

export function trackPageview(path: string, locale: string): void {
  if (getConsent() !== 'granted') return
  try {
    fetch('/api/track/pageview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, locale }),
      keepalive: true,
    }).catch(() => {})
  } catch {
    // Best-effort only — a failed beacon should never affect the page.
  }
}
