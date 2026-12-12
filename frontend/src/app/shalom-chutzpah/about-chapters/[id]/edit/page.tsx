import { notFound } from 'next/navigation'
import { readLocalExportedArray } from '@/lib/tsDataArray'
import { ABOUT_CHAPTERS_RESOURCE } from '@/lib/aboutChaptersFile'
import type { AboutChapter } from '@/data/about'
import ChapterForm from '../../ChapterForm'

export default async function EditChapterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const chapters = readLocalExportedArray<AboutChapter>('src/data/about.ts', ABOUT_CHAPTERS_RESOURCE.exportName)
  const chapter = chapters.find((c) => c.id === id)
  if (!chapter) notFound()

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>Edit: {chapter.label}</h1>
      <ChapterForm mode="edit" initialChapter={chapter} existingIds={chapters.map((c) => c.id)} />
    </div>
  )
}
