import { readLocalExportedArray } from '@/lib/tsDataArray'
import { HOME_VIDEOS_RESOURCE } from '@/lib/homeVideosFile'
import type { HomeVideo } from '@/data/home'
import ResourceList from '../../ResourceList'

export default function HomeVideosPage() {
  const videos = readLocalExportedArray<HomeVideo>('src/data/home.ts', HOME_VIDEOS_RESOURCE.exportName)
  const rows = videos.map((v) => ({ id: v.id, title: v.title, subtitle: v.channelName }))

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Featured videos</h1>
      <p style={{ fontSize: '0.85rem', opacity: 0.6, marginBottom: '1.5rem' }}>Shown in the Featured Content carousel on the home page.</p>
      <ResourceList rows={rows} basePath="/shalom-chutzpah/home/videos" newLabel="Add video" emptyLabel="No videos yet." />
    </div>
  )
}
