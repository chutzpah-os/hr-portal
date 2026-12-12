import Link from 'next/link'
import { getAllPosts } from '@/lib/blog'
import { BOOKS } from '@/data/writing'
import { ABOUT_CHAPTERS } from '@/data/about'
import { PRODUCTS } from '@/data/solutions'
import { CHALLENGES } from '@/data/challenges'
import { HOME_VIDEOS } from '@/data/home'
import { getPageviewSummary, getLeadsSummary } from '@/lib/analytics'
import AnalyticsPanel from './AnalyticsPanel'

function StatCard({ href, label, value, caption }: { href: string; label: string; value: number; caption: string }) {
  return (
    <Link
      href={href}
      style={{
        display: 'block',
        padding: '1.25rem',
        border: '1px solid var(--white-15)',
        borderRadius: 8,
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent)', marginBottom: '0.4rem' }}>
        {label}
      </div>
      <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{value}</div>
      <div style={{ fontSize: '0.85rem', color: 'var(--white-60)' }}>{caption}</div>
    </Link>
  )
}

export default async function AnnexDashboardPage() {
  const postCount = new Set(getAllPosts().map((p) => p.slug)).size
  const [pageviews, leads] = await Promise.all([getPageviewSummary(30), getLeadsSummary()])

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
        Dashboard
      </h1>
      <p style={{ color: 'var(--white-60)', marginBottom: '2rem' }}>
        Internal tools for managing the site. Pick a section from the left.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', maxWidth: 900, marginBottom: '2.5rem' }}>
        <StatCard href="/shalom-chutzpah/posts" label="Blog" value={postCount} caption="published posts" />
        <StatCard href="/shalom-chutzpah/books" label="Writing" value={BOOKS.length} caption="books" />
        <StatCard href="/shalom-chutzpah/about-chapters" label="About" value={ABOUT_CHAPTERS.length} caption="chapters" />
        <StatCard href="/shalom-chutzpah/lab" label="Lab" value={PRODUCTS.length} caption="products" />
        <StatCard href="/shalom-chutzpah/challenges" label="Challenges" value={CHALLENGES.length} caption="challenges" />
        <StatCard href="/shalom-chutzpah/home" label="Home" value={HOME_VIDEOS.length} caption="featured videos" />
      </div>

      <h2 style={{ fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
        Analytics
      </h2>
      <AnalyticsPanel pageviews={pageviews} leads={leads} />
    </div>
  )
}
