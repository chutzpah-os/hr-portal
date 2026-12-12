import { makeDeleteHandler, makeUpdateHandler } from '@/lib/adminCrudRoute'
import { CHALLENGES_RESOURCE, validateChallenge } from '@/lib/challengesFile'

export const runtime = 'nodejs'

export const PUT = makeUpdateHandler(CHALLENGES_RESOURCE, validateChallenge, 'challenge')
export const DELETE = makeDeleteHandler(CHALLENGES_RESOURCE, 'challenge')
