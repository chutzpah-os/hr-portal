import { readLocalExportedArray } from '@/lib/tsDataArray'
import { HOME_VIDEOS_RESOURCE } from '@/lib/homeVideosFile'
import type { HomeVideo } from '@/data/home'
import VideoForm from '../VideoForm'

export default function NewHomeVideoPage() {
  const videos = readLocalExportedArray<HomeVideo>('src/data/home.ts', HOME_VIDEOS_RESOURCE.exportName)
  return <VideoForm mode="new" existingIds={videos.map((v) => v.id)} />
}
