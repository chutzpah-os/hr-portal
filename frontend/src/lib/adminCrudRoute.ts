// Route-handler factory for the id-keyed array-resource admin modules
// (books, about chapters, products, challenges, home videos). Each
// resource's route.ts files just call these with a descriptor + validator —
// the guard/rate-limit/error-mapping ceremony (identical across all of
// them, mirrored from the blog posts routes) lives here once.

import { NextResponse } from 'next/server'
import { guardAdminMutation } from './adminGuard'
import { checkAndRecordAttempt, getClientIp } from './rateLimit'
import {
  type ArrayResource,
  type WithId,
  ResourceConflictError,
  ResourceNotFoundError,
  createResourceItem,
  updateResourceItem,
  deleteResourceItem,
} from './tsArrayResource'

const MUTATION_RATE_LIMIT = { maxAttempts: 30, windowMs: 60 * 60 * 1000 }

async function rateLimitOrNull(request: Request): Promise<NextResponse | null> {
  const rateLimit = await checkAndRecordAttempt('admin_mutation', getClientIp(request), MUTATION_RATE_LIMIT)
  if (rateLimit.allowed) return null
  return NextResponse.json(
    { error: 'Too many changes. Slow down.' },
    { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } },
  )
}

export function makeCreateHandler<T extends WithId>(
  resource: ArrayResource,
  validate: (body: unknown) => T,
  noun: string,
) {
  return async function POST(request: Request) {
    const unauthorized = await guardAdminMutation(request)
    if (unauthorized) return unauthorized

    const rateLimited = await rateLimitOrNull(request)
    if (rateLimited) return rateLimited

    const body = await request.json().catch(() => null)
    let item: T
    try {
      item = validate(body)
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : 'Invalid payload' }, { status: 400 })
    }

    try {
      await createResourceItem(resource, item, `content: add ${noun} "${item.id}"`)
    } catch (err) {
      if (err instanceof ResourceConflictError) return NextResponse.json({ error: err.message }, { status: 409 })
      return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub commit failed' }, { status: 502 })
    }

    return NextResponse.json({ ok: true, id: item.id })
  }
}

export function makeUpdateHandler<T extends WithId>(
  resource: ArrayResource,
  validate: (body: unknown) => T,
  noun: string,
) {
  return async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const unauthorized = await guardAdminMutation(request)
    if (unauthorized) return unauthorized

    const { id } = await params
    const rateLimited = await rateLimitOrNull(request)
    if (rateLimited) return rateLimited

    const body = await request.json().catch(() => null)
    let item: T
    try {
      item = validate(body)
    } catch (err) {
      return NextResponse.json({ error: err instanceof Error ? err.message : 'Invalid payload' }, { status: 400 })
    }

    try {
      await updateResourceItem(resource, id, item, `content: update ${noun} "${id}"`)
    } catch (err) {
      if (err instanceof ResourceConflictError) return NextResponse.json({ error: err.message }, { status: 409 })
      if (err instanceof ResourceNotFoundError) return NextResponse.json({ error: err.message }, { status: 404 })
      return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub commit failed' }, { status: 502 })
    }

    return NextResponse.json({ ok: true, id: item.id })
  }
}

export function makeDeleteHandler(resource: ArrayResource, noun: string) {
  return async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const unauthorized = await guardAdminMutation(request)
    if (unauthorized) return unauthorized

    const { id } = await params
    const rateLimited = await rateLimitOrNull(request)
    if (rateLimited) return rateLimited

    try {
      await deleteResourceItem(resource, id, `content: delete ${noun} "${id}"`)
    } catch (err) {
      if (err instanceof ResourceNotFoundError) return NextResponse.json({ error: err.message }, { status: 404 })
      return NextResponse.json({ error: err instanceof Error ? err.message : 'GitHub delete failed' }, { status: 502 })
    }

    return NextResponse.json({ ok: true, id })
  }
}
