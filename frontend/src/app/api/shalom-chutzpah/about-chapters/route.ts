import { makeCreateHandler } from '@/lib/adminCrudRoute'
import { ABOUT_CHAPTERS_RESOURCE, validateAboutChapter } from '@/lib/aboutChaptersFile'

export const runtime = 'nodejs'

export const POST = makeCreateHandler(ABOUT_CHAPTERS_RESOURCE, validateAboutChapter, 'about chapter')
