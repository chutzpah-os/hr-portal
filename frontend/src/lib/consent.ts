const KEY = 'marketing_consent'

export type ConsentChoice = 'granted' | 'denied'

export function getConsent(): ConsentChoice | null {
  if (typeof window === 'undefined') return null
  try {
    const stored = localStorage.getItem(KEY)
    return stored === 'granted' || stored === 'denied' ? stored : null
  } catch {
    return null
  }
}

export function setConsent(choice: ConsentChoice): void {
  try {
    localStorage.setItem(KEY, choice)
  } catch {
    // If storage isn't available, the banner just reappears next load.
  }
}
