import { NextResponse } from 'next/server'
import { firestoreCollection } from '@/lib/firebaseAdmin'
import { DEFAULT_LAF_DOWNLOAD_PATH, LAF_DOWNLOAD_PATHS } from './constants'

export const runtime = 'nodejs'

const COLLECTION = 'laf-lead-downloads'
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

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

  const { firstName, lastName, country, email, consent, locale } = body as Record<string, unknown>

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

  await collection.add({
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    country: country.trim(),
    email: normalizedEmail,
    consentContactAndStorage: true,
    locale: typeof locale === 'string' ? locale : null,
    submittedAt: new Date().toISOString(),
  })

  const snapshot = await collection.count().get()
  const downloadUrl =
    typeof locale === 'string' && locale in LAF_DOWNLOAD_PATHS ? LAF_DOWNLOAD_PATHS[locale] : DEFAULT_LAF_DOWNLOAD_PATH

  return NextResponse.json({ message: 'ok', downloadUrl, count: snapshot.data().count }, { status: 201 })
}
