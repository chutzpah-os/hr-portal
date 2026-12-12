import { makeCreateHandler } from '@/lib/adminCrudRoute'
import { CHALLENGES_RESOURCE, validateChallenge } from '@/lib/challengesFile'

export const runtime = 'nodejs'

export const POST = makeCreateHandler(CHALLENGES_RESOURCE, validateChallenge, 'challenge')
