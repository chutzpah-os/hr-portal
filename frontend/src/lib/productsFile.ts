import type { ArrayResource } from './tsArrayResource'
import type { Product, StartupStage } from '@/data/solutions'

export const PRODUCTS_RESOURCE: ArrayResource = {
  repoPath: 'frontend/src/data/solutions.ts',
  exportName: 'PRODUCTS',
}

export const TRANSLATION_LOCALES = ['pt', 'es', 'fr', 'ca'] as const
export type TranslationLocale = (typeof TRANSLATION_LOCALES)[number]

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
const STAGES: StartupStage[] = ['Ideation', 'Validation', 'MVP', 'Early Traction', 'PMF', 'Growth', 'Scale']
const IMAGE_FITS = ['contain', 'cover']

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

function strArray(v: unknown): string[] {
  return Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x.trim() : '')).filter(Boolean) : []
}

export interface MetricInput {
  label: string
  value: string
}

function metrics(v: unknown): MetricInput[] | undefined {
  if (!Array.isArray(v)) return undefined
  const out = v
    .map((m) => {
      const o = m as Record<string, unknown> | null
      return { label: str(o?.label), value: str(o?.value) }
    })
    .filter((m) => m.label && m.value)
  return out.length > 0 ? out : undefined
}

function cta(v: unknown): Product['cta'] | undefined {
  const o = v as Record<string, unknown> | null
  if (!o) return undefined
  const label = str(o.label)
  const href = str(o.href)
  if (!label || !href) return undefined
  return { label, href, ...(o.external ? { external: true } : {}) }
}

interface TranslationFields {
  tagline: string
  shortDescription: string
  fullDescription: string
  lafDescription?: string
  tags: string[]
  metrics?: MetricInput[]
}

function translation(v: unknown): TranslationFields | null {
  const o = v as Record<string, unknown> | null
  if (!o) return null
  const tagline = str(o.tagline)
  const shortDescription = str(o.shortDescription)
  const fullDescription = str(o.fullDescription)
  if (!tagline || !shortDescription || !fullDescription) return null
  const lafDescription = str(o.lafDescription)
  const m = metrics(o.metrics)
  return {
    tagline,
    shortDescription,
    fullDescription,
    ...(lafDescription ? { lafDescription } : {}),
    tags: strArray(o.tags),
    ...(m ? { metrics: m } : {}),
  }
}

export function validateProduct(body: unknown): Product {
  const b = body as Record<string, unknown> | null
  if (!b) throw new Error('Invalid payload.')

  const id = str(b.id)
  if (!SLUG_PATTERN.test(id)) throw new Error('Id must be lowercase letters, numbers and hyphens only.')

  const name = str(b.name)
  if (!name) throw new Error('Name is required.')

  const status = str(b.status) as StartupStage
  if (!STAGES.includes(status)) throw new Error('Invalid status/stage.')

  const en = translation(b)
  if (!en) throw new Error('English tagline, short description and full description are required.')

  const image = str(b.image)
  const imageFit = str(b.imageFit)
  const modalImage = str(b.modalImage)

  const product: Product = {
    id,
    name,
    status,
    tagline: en.tagline,
    shortDescription: en.shortDescription,
    fullDescription: en.fullDescription,
    tags: en.tags,
    ...(en.lafDescription ? { lafDescription: en.lafDescription } : {}),
    ...(en.metrics ? { metrics: en.metrics } : {}),
    ...(image ? { image } : {}),
    ...(IMAGE_FITS.includes(imageFit) ? { imageFit: imageFit as 'contain' | 'cover' } : {}),
    ...(modalImage ? { modalImage } : {}),
    ...(b.active === false ? { active: false } : {}),
  }

  const ctaValue = cta(b.cta)
  if (ctaValue) product.cta = ctaValue

  for (const locale of TRANSLATION_LOCALES) {
    const t = translation(b[locale])
    if (t) product[locale] = t
  }

  return product
}
