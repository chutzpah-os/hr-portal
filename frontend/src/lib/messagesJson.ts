// Edits a single top-level namespace (e.g. "home") across the 5 next-intl
// message files (messages/{locale}.json) without touching any other
// namespace in those files. Plain JSON — no AST needed, unlike the .ts data
// arrays. Node runtime only.

import fs from 'fs'
import path from 'path'
import { getFile, commitFiles } from './github'

export const MESSAGE_LOCALES = ['en', 'pt', 'es', 'fr', 'ca'] as const
export type MessageLocale = (typeof MESSAGE_LOCALES)[number]

function repoPathFor(locale: string): string {
  return `frontend/messages/${locale}.json`
}

function localPathFor(locale: string): string {
  return path.join(process.cwd(), 'messages', `${locale}.json`)
}

// Fast local-fs read for Server Components.
export function readLocalNamespace(namespace: string): Partial<Record<MessageLocale, Record<string, string>>> {
  const result: Partial<Record<MessageLocale, Record<string, string>>> = {}
  for (const locale of MESSAGE_LOCALES) {
    const data = JSON.parse(fs.readFileSync(localPathFor(locale), 'utf8'))
    result[locale] = data[namespace] ?? {}
  }
  return result
}

// Merges `namespace: values` into each locale's JSON file (only for the
// locales present in `perLocaleValues`), committing all of them together.
export async function updateNamespaceAcrossLocales(
  namespace: string,
  perLocaleValues: Partial<Record<MessageLocale, Record<string, string>>>,
  message: string,
): Promise<void> {
  const files: { path: string; content: string; sha?: string }[] = []
  for (const [locale, values] of Object.entries(perLocaleValues)) {
    if (!values) continue
    const repoPath = repoPathFor(locale)
    const file = await getFile(repoPath)
    if (!file) throw new Error(`File not found in repo: ${repoPath}`)
    const data = JSON.parse(file.content)
    data[namespace] = values
    files.push({ path: repoPath, content: `${JSON.stringify(data, null, 2)}\n`, sha: file.sha })
  }
  await commitFiles(files, message)
}
