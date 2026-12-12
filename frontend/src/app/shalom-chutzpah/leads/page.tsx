import {
  getContactSubmissions,
  getLpResponses,
  getLafDownloads,
  getNewsletterSignups,
  getAccessRequests,
} from '@/lib/analytics'
import LeadsTable, { type LeadsTab } from './LeadsTable'

function formatDate(iso: string): string {
  return iso.replace('T', ' ').slice(0, 16)
}

export default async function AdminLeadsPage() {
  const [contact, lp, laf, newsletter, access] = await Promise.all([
    getContactSubmissions(),
    getLpResponses(),
    getLafDownloads(),
    getNewsletterSignups(),
    getAccessRequests(),
  ])

  const tabs: LeadsTab[] = [
    {
      key: 'contact',
      label: 'Contact',
      headers: ['Name', 'Email', 'Phone', 'Date'],
      rows: contact.map((r) => ({
        id: r.id,
        search: `${r.name} ${r.email}`,
        cells: [r.name, r.email, r.phone ?? '—', formatDate(r.submittedAt)],
      })),
    },
    {
      key: 'lp',
      label: 'LP',
      headers: ['Email', 'Locale', 'Answers', 'Date'],
      rows: lp.map((r) => ({
        id: r.id,
        search: `${r.leadEmail ?? ''}`,
        cells: [r.leadEmail ?? '—', r.locale ?? '—', String(r.answerCount), formatDate(r.submittedAt)],
      })),
    },
    {
      key: 'laf',
      label: 'Booklet',
      headers: ['Name', 'Email', 'Country', 'Locale', 'Date'],
      rows: laf.map((r) => ({
        id: r.id,
        search: `${r.firstName} ${r.lastName} ${r.email}`,
        cells: [`${r.firstName} ${r.lastName}`, r.email, r.country, r.locale ?? '—', formatDate(r.submittedAt)],
      })),
    },
    {
      key: 'newsletter',
      label: 'Newsletter',
      headers: ['Name', 'Email', 'Date'],
      rows: newsletter.map((r) => ({
        id: r.id,
        search: `${r.name} ${r.email}`,
        cells: [r.name, r.email, formatDate(r.subscribedAt)],
      })),
    },
    {
      key: 'access',
      label: 'Access requests',
      headers: ['Name', 'Email', 'Location', 'Connection', 'LinkedIn', 'Date'],
      rows: access.map((r) => ({
        id: r.id,
        search: `${r.name} ${r.email}`,
        cells: [r.name, r.email, r.location, r.connection, r.linkedin, formatDate(r.submittedAt)],
      })),
    },
  ]

  return <LeadsTable tabs={tabs} />
}
