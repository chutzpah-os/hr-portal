import { readLocalExportedArray } from '@/lib/tsDataArray'
import { ABOUT_CHAPTERS_RESOURCE } from '@/lib/aboutChaptersFile'
import type { AboutChapter } from '@/data/about'
import ResourceList from '../ResourceList'

export default function AboutChaptersPage() {
  const chapters = readLocalExportedArray<AboutChapter>('src/data/about.ts', ABOUT_CHAPTERS_RESOURCE.exportName)
  const rows = chapters.map((c) => ({ id: c.id, title: c.label, subtitle: `${c.paragraphs.length} paragraph(s)` }))

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>About</h1>
      <p style={{ fontSize: '0.85rem', opacity: 0.6, marginBottom: '1.5rem' }}>
        Chapters render on the /about page in this order.
      </p>
      <ResourceList rows={rows} basePath="/shalom-chutzpah/about-chapters" newLabel="New chapter" emptyLabel="No chapters yet." />
    </div>
  )
}
