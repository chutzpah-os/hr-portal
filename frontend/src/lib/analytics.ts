import * as admin from 'firebase-admin'
import { firestoreCollection } from './firebaseAdmin'

const MAX_ROWS = 500

function dayNDaysAgo(days: number): string {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString().slice(0, 10)
}

export interface PageviewTrendPoint {
  day: string
  views: number
  uniques: number
}

export interface PageviewSummary {
  totalViews: number
  totalUniques: number
  trend: PageviewTrendPoint[]
}

// Both collections only ever need the `day` field read back here — the
// projection keeps this cheap even as the collections grow, since Firestore
// bills reads per returned field-set, not per full document.
export async function getPageviewSummary(days = 30): Promise<PageviewSummary> {
  const startDay = dayNDaysAgo(days)

  const [viewsSnap, uniquesSnap] = await Promise.all([
    firestoreCollection('page_views').where('day', '>=', startDay).select('day').get(),
    firestoreCollection('unique_visitors').where('day', '>=', startDay).select('day').get(),
  ])

  const viewsByDay = new Map<string, number>()
  viewsSnap.forEach((doc) => {
    const day = doc.get('day') as string
    viewsByDay.set(day, (viewsByDay.get(day) ?? 0) + 1)
  })

  const uniquesByDay = new Map<string, number>()
  uniquesSnap.forEach((doc) => {
    const day = doc.get('day') as string
    uniquesByDay.set(day, (uniquesByDay.get(day) ?? 0) + 1)
  })

  const trend: PageviewTrendPoint[] = []
  for (let i = days - 1; i >= 0; i--) {
    const day = dayNDaysAgo(i)
    trend.push({ day, views: viewsByDay.get(day) ?? 0, uniques: uniquesByDay.get(day) ?? 0 })
  }

  return {
    totalViews: viewsSnap.size,
    totalUniques: uniquesSnap.size,
    trend,
  }
}

export interface LeadsSummary {
  totalUnique: number
  bySource: { source: string; label: string; count: number }[]
}

export async function getLeadsSummary(): Promise<LeadsSummary> {
  const [contact, lp, laf, newsletter, access] = await Promise.all([
    firestoreCollection('contact').select('email').get(),
    firestoreCollection('lp_responses').select('leadEmail').get(),
    firestoreCollection('laf-lead-downloads').select('email').get(),
    firestoreCollection('newsletter-hr-psf').select('email').get(),
    firestoreCollection('site_access_requests').select('email').get(),
  ])

  const uniqueKeys = new Set<string>()
  const addDocs = (snap: admin.firestore.QuerySnapshot, field: string) => {
    snap.forEach((doc) => {
      const email = doc.get(field) as string | null | undefined
      uniqueKeys.add(email ? email.toLowerCase() : `anon:${doc.id}`)
    })
  }
  addDocs(contact, 'email')
  addDocs(lp, 'leadEmail')
  addDocs(laf, 'email')
  addDocs(newsletter, 'email')
  addDocs(access, 'email')

  return {
    totalUnique: uniqueKeys.size,
    bySource: [
      { source: 'contact', label: 'Contact', count: contact.size },
      { source: 'lp', label: 'LP', count: lp.size },
      { source: 'laf', label: 'Booklet', count: laf.size },
      { source: 'newsletter', label: 'Newsletter', count: newsletter.size },
      { source: 'access', label: 'Access requests', count: access.size },
    ],
  }
}

export interface ContactSubmission {
  id: string
  name: string
  email: string
  phone: string | null
  submittedAt: string
}

export async function getContactSubmissions(): Promise<ContactSubmission[]> {
  const snap = await firestoreCollection('contact').orderBy('submittedAt', 'desc').limit(MAX_ROWS).get()
  return snap.docs.map((doc) => {
    const data = doc.data()
    return { id: doc.id, name: data.name, email: data.email, phone: data.phone ?? null, submittedAt: data.submittedAt }
  })
}

export interface LpResponseRow {
  id: string
  leadEmail: string | null
  locale: string | null
  answerCount: number
  submittedAt: string
}

export async function getLpResponses(): Promise<LpResponseRow[]> {
  const snap = await firestoreCollection('lp_responses').orderBy('submittedAt', 'desc').limit(MAX_ROWS).get()
  return snap.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      leadEmail: data.leadEmail ?? null,
      locale: data.locale ?? null,
      answerCount: Array.isArray(data.answers) ? data.answers.length : 0,
      submittedAt: data.submittedAt,
    }
  })
}

export interface LafDownloadRow {
  id: string
  firstName: string
  lastName: string
  country: string
  email: string
  locale: string | null
  submittedAt: string
}

export async function getLafDownloads(): Promise<LafDownloadRow[]> {
  const snap = await firestoreCollection('laf-lead-downloads').orderBy('submittedAt', 'desc').limit(MAX_ROWS).get()
  return snap.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      firstName: data.firstName,
      lastName: data.lastName,
      country: data.country,
      email: data.email,
      locale: data.locale ?? null,
      submittedAt: data.submittedAt,
    }
  })
}

export interface NewsletterSignupRow {
  id: string
  name: string
  email: string
  subscribedAt: string
}

export async function getNewsletterSignups(): Promise<NewsletterSignupRow[]> {
  const snap = await firestoreCollection('newsletter-hr-psf').orderBy('subscribedAt', 'desc').limit(MAX_ROWS).get()
  return snap.docs.map((doc) => {
    const data = doc.data()
    return { id: doc.id, name: data.name, email: data.email, subscribedAt: data.subscribedAt }
  })
}

export interface AccessRequestRow {
  id: string
  name: string
  email: string
  location: string
  connection: string
  linkedin: string
  submittedAt: string
}

export async function getAccessRequests(): Promise<AccessRequestRow[]> {
  const snap = await firestoreCollection('site_access_requests').orderBy('submittedAt', 'desc').limit(MAX_ROWS).get()
  return snap.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      name: data.name,
      email: data.email,
      location: data.location,
      connection: data.connection,
      linkedin: data.linkedin,
      submittedAt: data.submittedAt,
    }
  })
}
