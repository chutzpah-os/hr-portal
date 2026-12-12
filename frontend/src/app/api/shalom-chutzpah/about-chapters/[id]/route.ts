import { makeDeleteHandler, makeUpdateHandler } from '@/lib/adminCrudRoute'
import { ABOUT_CHAPTERS_RESOURCE, validateAboutChapter } from '@/lib/aboutChaptersFile'

export const runtime = 'nodejs'

export const PUT = makeUpdateHandler(ABOUT_CHAPTERS_RESOURCE, validateAboutChapter, 'about chapter')
export const DELETE = makeDeleteHandler(ABOUT_CHAPTERS_RESOURCE, 'about chapter')
