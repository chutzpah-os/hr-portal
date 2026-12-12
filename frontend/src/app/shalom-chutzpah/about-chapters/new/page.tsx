import { readLocalExportedArray } from '@/lib/tsDataArray'
import { ABOUT_CHAPTERS_RESOURCE } from '@/lib/aboutChaptersFile'
import type { AboutChapter } from '@/data/about'
import ChapterForm from '../ChapterForm'

export default function NewChapterPage() {
  const chapters = readLocalExportedArray<AboutChapter>('src/data/about.ts', ABOUT_CHAPTERS_RESOURCE.exportName)
  return <ChapterForm mode="new" existingIds={chapters.map((c) => c.id)} />
}
