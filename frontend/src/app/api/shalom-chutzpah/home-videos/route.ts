import { makeCreateHandler } from '@/lib/adminCrudRoute'
import { HOME_VIDEOS_RESOURCE, validateHomeVideo } from '@/lib/homeVideosFile'

export const runtime = 'nodejs'

export const POST = makeCreateHandler(HOME_VIDEOS_RESOURCE, validateHomeVideo, 'home video')
