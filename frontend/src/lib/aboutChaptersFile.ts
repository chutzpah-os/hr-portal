import type { ArrayResource } from './tsArrayResource'
import type { AboutChapter } from '@/data/about'

export const ABOUT_CHAPTERS_RESOURCE: ArrayResource = {
  repoPath: 'frontend/src/data/about.ts',
  exportName: 'ABOUT_CHAPTERS',
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

function paragraphs(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  return v.map((p) => (typeof p === 'string' ? p.trim() : '')).filter(Boolean)
}

export function validateAboutChapter(body: unknown): AboutChapter {
  const b = body as Record<string, unknown> | null
  if (!b) throw new Error('Invalid payload.')

  const id = str(b.id)
  if (!SLUG_PATTERN.test(id)) throw new Error('Id must be lowercase letters, numbers and hyphens only.')

  const image = str(b.image)

  const label = str(b.label)
  const labelPt = str(b.labelPt)
  const labelEs = str(b.labelEs)
  const labelFr = str(b.labelFr)
  const labelCa = str(b.labelCa)
  if (!label || !labelPt || !labelEs || !labelFr || !labelCa) {
    throw new Error('A chapter label is required in all 5 languages.')
  }

  const p = paragraphs(b.paragraphs)
  const pPt = paragraphs(b.paragraphsPt)
  const pEs = paragraphs(b.paragraphsEs)
  const pFr = paragraphs(b.paragraphsFr)
  const pCa = paragraphs(b.paragraphsCa)
  if (p.length === 0 || pPt.length === 0 || pEs.length === 0 || pFr.length === 0 || pCa.length === 0) {
    throw new Error('At least one paragraph is required in all 5 languages.')
  }

  const closing = str(b.closing)
  const closingPt = str(b.closingPt)
  const closingEs = str(b.closingEs)
  const closingFr = str(b.closingFr)
  const closingCa = str(b.closingCa)

  return {
    id,
    ...(image ? { image } : {}),
    label,
    labelPt,
    labelEs,
    labelFr,
    labelCa,
    paragraphs: p,
    paragraphsPt: pPt,
    paragraphsEs: pEs,
    paragraphsFr: pFr,
    paragraphsCa: pCa,
    ...(closing ? { closing } : {}),
    ...(closingPt ? { closingPt } : {}),
    ...(closingEs ? { closingEs } : {}),
    ...(closingFr ? { closingFr } : {}),
    ...(closingCa ? { closingCa } : {}),
  }
}
