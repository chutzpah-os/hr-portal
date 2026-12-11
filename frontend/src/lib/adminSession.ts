// Web Crypto only (no Node `crypto` import) so this runs unmodified in both
// the edge middleware and nodejs-runtime API routes — see accessChallenge.ts
// for the Node-only sibling pattern this mirrors.

export const ADMIN_SESSION_COOKIE = 'admin_session'
export const ADMIN_SESSION_MAX_AGE_SECONDS = 12 * 60 * 60
const SESSION_TTL_MS = ADMIN_SESSION_MAX_AGE_SECONDS * 1000

function toBase64Url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
}

async function sign(payload: string): Promise<string> {
  const secret = process.env.ADMIN_SESSION_SECRET
  if (!secret) throw new Error('ADMIN_SESSION_SECRET is not set')
  const key = await hmacKey(secret)
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload))
  return toBase64Url(signature)
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let mismatch = 0
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return mismatch === 0
}

export async function createSessionCookieValue(): Promise<string> {
  const payload = String(Date.now() + SESSION_TTL_MS)
  return `${payload}.${await sign(payload)}`
}

export async function verifySessionCookieValue(value: string | undefined | null): Promise<boolean> {
  if (!value) return false
  const lastDot = value.lastIndexOf('.')
  if (lastDot === -1) return false

  const payload = value.slice(0, lastDot)
  const signature = value.slice(lastDot + 1)

  let expectedSignature: string
  try {
    expectedSignature = await sign(payload)
  } catch {
    return false
  }
  if (!constantTimeEqual(signature, expectedSignature)) return false

  const expiry = Number(payload)
  return Number.isFinite(expiry) && Date.now() < expiry
}

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function verifyAdminPassword(submitted: string): Promise<boolean> {
  const expectedHash = process.env.ADMIN_PASSWORD_HASH
  if (!expectedHash) return false
  const submittedHash = await sha256Hex(submitted)
  return constantTimeEqual(submittedHash, expectedHash.trim().toLowerCase())
}

// Defense in depth for API routes — middleware already gates /admin pages,
// but mutation routes re-check the cookie themselves too.
export async function hasValidAdminSession(request: Request): Promise<boolean> {
  const cookieHeader = request.headers.get('cookie') ?? ''
  const match = cookieHeader.match(new RegExp(`${ADMIN_SESSION_COOKIE}=([^;]+)`))
  return verifySessionCookieValue(match?.[1])
}
