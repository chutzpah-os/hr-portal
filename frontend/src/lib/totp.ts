// RFC 6238 TOTP (HOTP-HMAC-SHA1 over 30s steps), implemented with Web Crypto
// only — same constraint as adminSession.ts, so this runs unmodified in
// both the edge middleware and nodejs-runtime routes.

const STEP_SECONDS = 30
const CODE_DIGITS = 6
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

function base32Decode(secret: string): Uint8Array {
  const cleaned = secret.toUpperCase().replace(/[^A-Z2-7]/g, '')
  const bytes: number[] = []
  let bits = 0
  let value = 0

  for (const char of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(char)
    if (idx === -1) continue
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      bits -= 8
      bytes.push((value >> bits) & 0xff)
    }
  }

  return new Uint8Array(bytes)
}

async function hmacSha1(keyBytes: Uint8Array, message: Uint8Array): Promise<ArrayBuffer> {
  const key = await crypto.subtle.importKey('raw', keyBytes as BufferSource, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  return crypto.subtle.sign('HMAC', key, message as BufferSource)
}

function counterBytes(counter: number): Uint8Array {
  // TOTP counters fit comfortably in the low 32 bits for the foreseeable
  // future (30s steps), but the spec's counter field is 8 bytes — the high
  // 4 bytes stay zero.
  const buf = new ArrayBuffer(8)
  const view = new DataView(buf)
  view.setUint32(4, counter, false)
  return new Uint8Array(buf)
}

async function hotp(secretBase32: string, counter: number): Promise<string> {
  const key = base32Decode(secretBase32)
  const hmac = new Uint8Array(await hmacSha1(key, counterBytes(counter)))
  const offset = hmac[hmac.length - 1] & 0x0f
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff)
  const code = binary % 10 ** CODE_DIGITS
  return code.toString().padStart(CODE_DIGITS, '0')
}

export async function generateTotp(secretBase32: string, forTime = Date.now()): Promise<string> {
  const counter = Math.floor(forTime / 1000 / STEP_SECONDS)
  return hotp(secretBase32, counter)
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let mismatch = 0
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return mismatch === 0
}

// Accepts the current 30s step and one step before/after to tolerate clock
// drift between the server and the authenticator app (~90s total window).
export async function verifyTotp(secretBase32: string, submitted: string): Promise<boolean> {
  const cleaned = submitted.trim()
  if (!/^\d{6}$/.test(cleaned)) return false

  const now = Date.now()
  for (const offset of [0, -1, 1]) {
    const candidate = await generateTotp(secretBase32, now + offset * STEP_SECONDS * 1000)
    if (constantTimeEqual(candidate, cleaned)) return true
  }
  return false
}
