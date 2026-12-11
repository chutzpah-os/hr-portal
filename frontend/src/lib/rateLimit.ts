// Firestore-backed rate limiting — generic so future admin modules can reuse
// it (e.g. mutation routes for solutions/challenges), not just blog login.
// Node runtime only (firebaseAdmin is Node-only). One doc per bucket+key
// (hashed), so growth is bounded by distinct attackers, not by attempts.

import { firestoreCollection } from './firebaseAdmin'
import { sha256Hex } from './adminSession'

interface RateLimitOptions {
  maxAttempts: number
  windowMs: number
}

interface RateLimitResult {
  allowed: boolean
  retryAfterSeconds: number
}

async function docIdFor(bucket: string, key: string): Promise<string> {
  return sha256Hex(`${bucket}:${key}`)
}

export async function checkAndRecordAttempt(
  bucket: string,
  key: string,
  { maxAttempts, windowMs }: RateLimitOptions,
): Promise<RateLimitResult> {
  const ref = firestoreCollection('admin_rate_limits').doc(await docIdFor(bucket, key))
  const snap = await ref.get()
  const now = Date.now()
  const data = snap.exists ? (snap.data() as { count: number; windowStart: number }) : null
  const withinWindow = !!data && now - data.windowStart < windowMs

  const windowStart = withinWindow ? data!.windowStart : now
  const count = withinWindow ? data!.count + 1 : 1

  await ref.set({ count, windowStart })

  if (count > maxAttempts) {
    return { allowed: false, retryAfterSeconds: Math.ceil((windowStart + windowMs - now) / 1000) }
  }
  return { allowed: true, retryAfterSeconds: 0 }
}

export async function resetRateLimit(bucket: string, key: string): Promise<void> {
  await firestoreCollection('admin_rate_limits').doc(await docIdFor(bucket, key)).delete()
}

// On Vercel, x-forwarded-for has the real client IP appended LAST — the
// first entry is attacker-controlled and must not be trusted as the key.
export function getClientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for')
  if (!xff) return 'unknown'
  const parts = xff.split(',').map((p) => p.trim()).filter(Boolean)
  return parts[parts.length - 1] || 'unknown'
}
