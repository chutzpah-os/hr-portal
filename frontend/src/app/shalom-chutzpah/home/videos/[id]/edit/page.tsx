import { notFound } from 'next/navigation'
import { readLocalExportedArray } from '@/lib/tsDataArray'
import { HOME_VIDEOS_RESOURCE } from '@/lib/homeVideosFile'
import type { HomeVideo } from '@/data/home'
import VideoForm from '../../VideoForm'

export default async function EditHomeVideoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const videos = readLocalExportedArray<HomeVideo>('src/data/home.ts', HOME_VIDEOS_RESOURCE.exportName)
  // Case-insensitive match: some client-side navigation path lowercases the
  // dynamic segment before the request reaches this page (reproducible even
  // right after a clean reload — not a caching artifact), and since YouTube
  // video ids are mixed-case, a strict match would 404 on a perfectly valid
  // id. The found record's own (correctly-cased) id is used everywhere below,
  // so this only affects the lookup, never what gets saved/deleted.
  const video = videos.find((v) => v.id.toLowerCase() === id.toLowerCase())
  if (!video) notFound()

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>Edit: {video.title}</h1>
      <VideoForm mode="edit" initialVideo={video} existingIds={videos.map((v) => v.id)} />
    </div>
  )
}
