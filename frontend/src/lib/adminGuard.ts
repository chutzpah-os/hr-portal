import { NextResponse } from 'next/server'
import { hasValidAdminSession } from './adminSession'

// Shared defense-in-depth checks for admin mutation API routes: same-origin
// (compared against the request's own Host, so it works on Vercel previews
// and local dev too, not just the production domain) + a valid session.
export async function guardAdminMutation(request: Request): Promise<NextResponse | null> {
  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 })
  }

  if (!(await hasValidAdminSession(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return null
}
