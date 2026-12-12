import type { ArrayResource } from './tsArrayResource'
import type { HomeVideo } from '@/data/home'

export const HOME_VIDEOS_RESOURCE: ArrayResource = {
  repoPath: 'frontend/src/data/home.ts',
  exportName: 'HOME_VIDEOS',
}

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : ''
}

export function validateHomeVideo(body: unknown): HomeVideo {
  const b = body as Record<string, unknown> | null
  if (!b) throw new Error('Invalid payload.')

  const id = str(b.id)
  const title = str(b.title)
  const thumbnail = str(b.thumbnail)
  const url = str(b.url)
  const channelName = str(b.channelName)
  const channelId = str(b.channelId)
  const publishedAt = str(b.publishedAt)

  if (!id) throw new Error('YouTube video id is required.')
  if (!title) throw new Error('Title is required.')
  if (!thumbnail) throw new Error('Thumbnail URL is required.')
  if (!url) throw new Error('Video URL is required.')
  if (!channelName) throw new Error('Channel name is required.')
  if (!channelId) throw new Error('Channel id is required.')

  return { id, title, thumbnail, url, channelName, channelId, publishedAt }
}
