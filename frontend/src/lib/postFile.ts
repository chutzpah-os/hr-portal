import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { FAQ, PostCategory } from './blog'
import { getAvailableBlogLangs } from './blog'
import { normalizeVideoEntries, type VideoEntry } from './videoEntry'

export interface PostLocaleInput {
  title: string
  date: string
  excerpt: string
  category: PostCategory
  tags: string[]
  groups: string[]
  faqs: FAQ[]
  content: string
  draft?: boolean
  cover?: string
  youtubeUrls?: VideoEntry[]
  instagramUrls?: VideoEntry[]
}

export function buildMdxFile(data: PostLocaleInput): string {
  const { content, ...rest } = data
  const frontmatter = Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined))
  return matter.stringify(content, frontmatter)
}

// Path relative to the repo root (this is a monorepo — frontend/ is a subdir).
export function blogFilePath(locale: string, slug: string): string {
  return `frontend/src/content/blog/${locale}/${slug}.mdx`
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export function isValidSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug)
}

// Reads straight off the deployed fs (same pattern as blog.ts's own reads) —
// fast, no network hop, but reflects the current deployment rather than a
// just-saved GitHub commit until Vercel finishes redeploying.
export function readPostLocales(slug: string): Record<string, PostLocaleInput> {
  const root = path.join(process.cwd(), 'src/content/blog')
  const locales: Record<string, PostLocaleInput> = {}

  for (const lang of getAvailableBlogLangs()) {
    const filePath = path.join(root, lang, `${slug}.mdx`)
    if (!fs.existsSync(filePath)) continue
    const { data, content } = matter(fs.readFileSync(filePath, 'utf8'))
    locales[lang] = {
      title: data.title ?? '',
      date: data.date ?? '',
      excerpt: data.excerpt ?? '',
      category: (data.category as PostCategory) ?? 'non-technical',
      tags: (data.tags as string[]) ?? [],
      groups: (data.groups as string[]) ?? [],
      faqs: (data.faqs as FAQ[]) ?? [],
      draft: data.draft === true,
      cover: typeof data.cover === 'string' ? data.cover : undefined,
      youtubeUrls: normalizeVideoEntries(data.youtubeUrls),
      instagramUrls: normalizeVideoEntries(data.instagramUrls),
      content,
    }
  }

  return locales
}
