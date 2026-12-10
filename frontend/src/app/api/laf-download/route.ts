import { NextResponse } from 'next/server'
import { firestoreCollection } from '@/lib/firebaseAdmin'
import { DEFAULT_LAF_DOWNLOAD_PATH, LAF_DOWNLOAD_PATHS } from './constants'

export const runtime = 'nodejs'

const COLLECTION = 'laf-lead-downloads'
const NEWSLETTER_COLLECTION = 'newsletter-hr-psf'
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Best-effort: a LAF signup also consented to future contact, so it folds
// into the same list the standalone newsletter form feeds. Never blocks
// the download response if it fails.
async function addToNewsletter(name: string, email: string) {
  try {
    const newsletter = firestoreCollection(NEWSLETTER_COLLECTION)
    const existing = await newsletter.where('email', '==', email).limit(1).get()
    if (!existing.empty) return
    await newsletter.add({ name, email, subscribedAt: new Date().toISOString(), source: 'laf-download' })
  } catch {
    // non-critical — the lead is already saved in COLLECTION regardless
  }
}

export async function GET() {
  const collection = firestoreCollection(COLLECTION)
  const snapshot = await collection.count().get()
  return NextResponse.json({ count: snapshot.data().count }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ message: 'Invalid JSON body' }, { status: 400 })
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ message: 'Invalid request body' }, { status: 400 })
  }

  const { firstName, lastName, country, email, consent, locale, website } = body as Record<string, unknown>

  // Honeypot: a hidden field real visitors never see or fill. Bots that
  // blindly fill every input on the page trip this instantly.
  if (typeof website === 'string' && website.trim().length > 0) {
    return NextResponse.json({ message: 'Verification failed' }, { status: 400 })
  }

  if (typeof firstName !== 'string' || firstName.trim().length < 1 || firstName.trim().length > 80) {
    return NextResponse.json({ message: 'firstName is required' }, { status: 400 })
  }
  if (typeof lastName !== 'string' || lastName.trim().length < 1 || lastName.trim().length > 80) {
    return NextResponse.json({ message: 'lastName is required' }, { status: 400 })
  }
  if (typeof country !== 'string' || country.trim().length < 2 || country.trim().length > 80) {
    return NextResponse.json({ message: 'country is required' }, { status: 400 })
  }
  if (typeof email !== 'string' || email.length > 254 || !EMAIL_REGEX.test(email)) {
    return NextResponse.json({ message: 'a valid email is required' }, { status: 400 })
  }
  if (consent !== true) {
    return NextResponse.json({ message: 'consent is required' }, { status: 400 })
  }

  const normalizedEmail = email.trim().toLowerCase()
  const collection = firestoreCollection(COLLECTION)
  const downloadUrl =
    typeof locale === 'string' && locale in LAF_DOWNLOAD_PATHS ? LAF_DOWNLOAD_PATHS[locale] : DEFAULT_LAF_DOWNLOAD_PATH

  // Idempotent on email: a genuine visitor re-downloading (new tab, lost
  // the file) just gets the link again instead of an error or a duplicate
  // row — this also keeps the counter from being inflated by resubmits.
  const fullName = `${firstName.trim()} ${lastName.trim()}`

  const existing = await collection.where('email', '==', normalizedEmail).limit(1).get()
  if (!existing.empty) {
    await addToNewsletter(fullName, normalizedEmail)
    const snapshot = await collection.count().get()
    return NextResponse.json({ message: 'ok', downloadUrl, count: snapshot.data().count }, { status: 200 })
  }

  await collection.add({
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    country: country.trim(),
    email: normalizedEmail,
    consentContactAndStorage: true,
    locale: typeof locale === 'string' ? locale : null,
    submittedAt: new Date().toISOString(),
  })
  await addToNewsletter(fullName, normalizedEmail)

  const snapshot = await collection.count().get()

  return NextResponse.json({ message: 'ok', downloadUrl, count: snapshot.data().count }, { status: 201 })
}
