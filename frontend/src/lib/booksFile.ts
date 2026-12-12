import type { ArrayResource } from './tsArrayResource'
import type { Book, BookLanguageCode, BookTopic } from '@/data/writing'

export const BOOKS_RESOURCE: ArrayResource = {
  repoPath: 'frontend/src/data/writing.ts',
  exportName: 'BOOKS',
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
const LANGUAGE_CODES: BookLanguageCode[] = ['pt', 'en']
const TOPICS: BookTopic[] = ['power', 'communication', 'languages']
const STATUSES = ['published', 'coming-soon'] as const

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

export function validateBook(body: unknown): Book {
  const b = body as Record<string, unknown> | null
  if (!b) throw new Error('Invalid payload.')

  const id = str(b.id)
  const title = str(b.title)
  const description = str(b.description)
  const language = str(b.language)
  const languageCode = str(b.languageCode) as BookLanguageCode
  const cover = str(b.cover)
  const status = str(b.status)
  const topics = Array.isArray(b.topics) ? b.topics.filter((t): t is BookTopic => TOPICS.includes(t as BookTopic)) : []

  if (!SLUG_PATTERN.test(id)) throw new Error('Id must be lowercase letters, numbers and hyphens only.')
  if (!title) throw new Error('Title is required.')
  if (!description) throw new Error('Description is required.')
  if (!language) throw new Error('Language is required.')
  if (!LANGUAGE_CODES.includes(languageCode)) throw new Error('Language code must be "pt" or "en".')
  if (!cover) throw new Error('Cover image is required.')
  if (!STATUSES.includes(status as (typeof STATUSES)[number])) throw new Error('Status must be "published" or "coming-soon".')
  if (topics.length === 0) throw new Error('Pick at least one topic.')

  const subtitle = str(b.subtitle)
  const asin = str(b.asin)

  return {
    id,
    title,
    ...(subtitle ? { subtitle } : {}),
    description,
    language,
    languageCode,
    topics,
    cover,
    status: status as Book['status'],
    ...(asin ? { asin } : {}),
  }
}
