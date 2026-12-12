#!/usr/bin/env node
// Run this yourself, locally: `node scripts/generate-totp-secret.mjs`
// Do NOT run this through an AI agent/assistant — the secret it prints is as
// sensitive as your admin password, and should never pass through a chat
// transcript or tool-call log.
//
// Prints a fresh TOTP secret + a scannable QR code (ASCII, right in this
// terminal — nothing is written to disk or sent anywhere). Scan it with
// Google Authenticator / Authy / 1Password etc., then put the printed
// secret into ADMIN_TOTP_SECRET in frontend/.env.local and in Vercel.

import crypto from 'node:crypto'
import QRCode from 'qrcode'

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

function base32Encode(buffer) {
  let bits = 0
  let value = 0
  let output = ''
  for (const byte of buffer) {
    value = (value << 8) | byte
    bits += 8
    while (bits >= 5) {
      bits -= 5
      output += BASE32_ALPHABET[(value >> bits) & 31]
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31]
  }
  return output
}

const secret = base32Encode(crypto.randomBytes(20))
const issuer = 'Haniel Rolemberg Admin'
const account = 'shalom-chutzpah'
const otpauthUrl = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&digits=6&period=30`

console.log('\nScan this QR code with your authenticator app:\n')
console.log(await QRCode.toString(otpauthUrl, { type: 'terminal', small: true }))
console.log(`Secret (also set this as ADMIN_TOTP_SECRET): ${secret}\n`)
