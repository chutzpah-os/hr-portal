import Link from 'next/link'
import { getAllPosts } from '@/lib/blog'

export default function AnnexDashboardPage() {
  const postCount = new Set(getAllPosts().map((p) => p.slug)).size

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
        Dashboard
      </h1>
      <p style={{ color: 'var(--white-60)', marginBottom: '2rem' }}>
        Internal tools for managing the site. Pick a section from the left.
      </p>

      <Link
        href="/shalom-chutzpah/posts"
        style={{
          display: 'block',
          maxWidth: 320,
          padding: '1.25rem',
          border: '1px solid var(--white-15)',
          borderRadius: 8,
          textDecoration: 'none',
          color: 'inherit',
        }}
      >
        <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent)', marginBottom: '0.4rem' }}>
          Blog
        </div>
        <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{postCount}</div>
        <div style={{ fontSize: '0.85rem', color: 'var(--white-60)' }}>published posts</div>
      </Link>
    </div>
  )
}
