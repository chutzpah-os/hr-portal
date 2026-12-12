import type { ArrayResource } from './tsArrayResource'
import type { Challenge } from '@/data/challenges'

export const CHALLENGES_RESOURCE: ArrayResource = {
  repoPath: 'frontend/src/data/challenges.ts',
  exportName: 'CHALLENGES',
}

export const TRANSLATION_LOCALES = ['pt', 'es', 'fr', 'ca'] as const
export type TranslationLocale = (typeof TRANSLATION_LOCALES)[number]

// Keys beyond the basic scalar/translation fields — surfaced in the admin
// form as a single raw-JSON "advanced" textarea per locale rather than a
// bespoke editor for each nested shape (roadmap phases, fundraising tiers,
// impact metrics, transparency breakdown, videos, FAQs, progress). Only
// these two sets are accepted; anything else in the advanced JSON is
// silently dropped rather than written into the data file unchecked.
const ROOT_ADVANCED_ARRAY_KEYS = ['benefits', 'roadmap', 'transparency', 'impactMetrics', 'videos', 'faqs'] as const
const ROOT_ADVANCED_OBJECT_KEYS = ['fundraisingGoals', 'progress'] as const
const TRANSLATION_ADVANCED_ARRAY_KEYS = ['benefits', 'roadmap', 'transparency', 'impactMetrics'] as const
const TRANSLATION_ADVANCED_OBJECT_KEYS = ['fundraisingGoals'] as const

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

function strArray(v: unknown): string[] {
  return Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x.trim() : '')).filter(Boolean) : []
}

function cta(v: unknown): Challenge['cta'] | undefined {
  const o = v as Record<string, unknown> | null
  if (!o) return undefined
  const label = str(o.label)
  const href = str(o.href)
  if (!label || !href) return undefined
  return { label, href, ...(o.external ? { external: true } : {}) }
}

function parseAdvanced(
  raw: string,
  arrayKeys: readonly string[],
  objectKeys: readonly string[],
): Record<string, unknown> {
  if (!raw.trim()) return {}
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('Advanced fields must be valid JSON.')
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Advanced fields must be a JSON object.')
  }
  const out: Record<string, unknown> = {}
  const o = parsed as Record<string, unknown>
  for (const key of arrayKeys) {
    if (key in o) {
      if (!Array.isArray(o[key])) throw new Error(`Advanced field "${key}" must be an array.`)
      out[key] = o[key]
    }
  }
  for (const key of objectKeys) {
    if (key in o) {
      if (typeof o[key] !== 'object' || o[key] === null || Array.isArray(o[key])) {
        throw new Error(`Advanced field "${key}" must be an object.`)
      }
      out[key] = o[key]
    }
  }
  return out
}

interface TranslationFields {
  tagline: string
  shortDescription: string
  fullDescription: string
  tags: string[]
}

function translation(v: unknown): TranslationFields | null {
  const o = v as Record<string, unknown> | null
  if (!o) return null
  const tagline = str(o.tagline)
  const shortDescription = str(o.shortDescription)
  const fullDescription = str(o.fullDescription)
  if (!tagline || !shortDescription || !fullDescription) return null
  return { tagline, shortDescription, fullDescription, tags: strArray(o.tags) }
}

export function validateChallenge(body: unknown): Challenge {
  const b = body as Record<string, unknown> | null
  if (!b) throw new Error('Invalid payload.')

  const id = str(b.id)
  if (!SLUG_PATTERN.test(id)) throw new Error('Id must be lowercase letters, numbers and hyphens only.')

  const name = str(b.name)
  if (!name) throw new Error('Name is required.')

  const en = translation(b)
  if (!en) throw new Error('English tagline, short description and full description are required.')

  const image = str(b.image)
  const imageFit = str(b.imageFit)
  const modalImage = str(b.modalImage)
  const startDate = str(b.startDate)
  const endDate = str(b.endDate)

  const rootAdvanced = parseAdvanced(str(b.advancedJson), ROOT_ADVANCED_ARRAY_KEYS, ROOT_ADVANCED_OBJECT_KEYS)

  const challenge: Challenge = {
    id,
    name,
    tagline: en.tagline,
    shortDescription: en.shortDescription,
    fullDescription: en.fullDescription,
    tags: en.tags,
    ...(image ? { image } : {}),
    ...(imageFit === 'contain' || imageFit === 'cover' ? { imageFit } : {}),
    ...(modalImage ? { modalImage } : {}),
    ...(startDate ? { startDate } : {}),
    ...(endDate ? { endDate } : {}),
    ...(b.active === false ? { active: false } : {}),
    ...rootAdvanced,
  }

  const ctaValue = cta(b.cta)
  if (ctaValue) challenge.cta = ctaValue

  for (const locale of TRANSLATION_LOCALES) {
    const raw = b[locale] as Record<string, unknown> | undefined
    const t = translation(raw)
    if (!t) continue
    const advanced = parseAdvanced(str(raw?.advancedJson), TRANSLATION_ADVANCED_ARRAY_KEYS, TRANSLATION_ADVANCED_OBJECT_KEYS)
    challenge[locale] = { ...t, ...advanced }
  }

  return challenge
}
