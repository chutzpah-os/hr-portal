import { notFound } from 'next/navigation'
import { readLocalExportedArray } from '@/lib/tsDataArray'
import { HOME_VIDEOS_RESOURCE } from '@/lib/homeVideosFile'
import type { HomeVideo } from '@/data/home'
import VideoForm from '../../VideoForm'

export default async function EditHomeVideoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const videos = readLocalExportedArray<HomeVideo>('src/data/home.ts', HOME_VIDEOS_RESOURCE.exportName)
  const video = videos.find((v) => v.id === id)
  if (!video) notFound()

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>Edit: {video.title}</h1>
      <VideoForm mode="edit" initialVideo={video} existingIds={videos.map((v) => v.id)} />
    </div>
  )
}
