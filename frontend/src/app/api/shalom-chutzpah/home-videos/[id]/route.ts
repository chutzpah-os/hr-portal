import { makeDeleteHandler, makeUpdateHandler } from '@/lib/adminCrudRoute'
import { HOME_VIDEOS_RESOURCE, validateHomeVideo } from '@/lib/homeVideosFile'

export const runtime = 'nodejs'

export const PUT = makeUpdateHandler(HOME_VIDEOS_RESOURCE, validateHomeVideo, 'home video')
export const DELETE = makeDeleteHandler(HOME_VIDEOS_RESOURCE, 'home video')
