'use client'

import Link from 'next/link'
import { useMemo, useState, type ReactNode } from 'react'

export interface ResourceRow {
  id: string
  title: string
  subtitle?: string
}

interface ResourceListProps {
  rows: ResourceRow[]
  basePath: string
  newLabel: string
  emptyLabel?: string
  renderBadges?: (id: string) => ReactNode
}

// Shared list view for the smaller array-resource admin modules (books,
// about chapters, products, challenges, home videos) — a search box over
// title/id plus a flat list linking into each item's edit page. Unlike the
// blog's PostsTable, these resources are small (a handful of items), so no
// category/locale filtering is needed.
export default function ResourceList({ rows, basePath, newLabel, emptyLabel, renderBadges }: ResourceListProps) {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => r.title.toLowerCase().includes(q) || r.id.toLowerCase().includes(q))
  }, [rows, query])

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '1rem', flexWrap: 'wrap' }}>
        <input
          placeholder="Search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: '1 1 240px', padding: '0.5rem 0.7rem', background: 'var(--accent-dim)', border: '1px solid var(--accent-mid)', borderRadius: 4, color: 'inherit' }}
        />
        <Link
          href={`${basePath}/new`}
          style={{ padding: '0.5rem 1rem', background: 'var(--accent)', color: '#fff', borderRadius: 4, textDecoration: 'none', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}
        >
          + {newLabel}
        </Link>
      </div>

      {filtered.length === 0 ? (
        <p style={{ opacity: 0.6 }}>{emptyLabel ?? 'Nothing here yet.'}</p>
      ) : (
        <div style={{ border: '1px solid var(--white-10)', borderRadius: 8, overflow: 'hidden' }}>
          {filtered.map((row, i) => (
            <Link
              key={row.id}
              href={`${basePath}/${row.id}/edit`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                padding: '0.8rem 1rem',
                borderBottom: i === filtered.length - 1 ? 'none' : '1px solid var(--white-10)',
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{row.title}</div>
                {row.subtitle && <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>{row.subtitle}</div>}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                {renderBadges?.(row.id)}
                <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>Edit →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
