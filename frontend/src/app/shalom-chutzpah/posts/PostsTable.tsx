'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

const ALL_LOCALES = ['ca', 'en', 'es', 'fr', 'pt'] as const

interface PostRow {
  slug: string
  title: string
  date: string
  langs: string[]
  category: string
  groups: string[]
}

interface PostsTableProps {
  rows: PostRow[]
}

export default function PostsTable({ rows }: PostsTableProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'all' | 'technical' | 'non-technical'>('all')
  const [locale, setLocale] = useState<'all' | (typeof ALL_LOCALES)[number]>('all')
  const [order, setOrder] = useState<'newest' | 'oldest'>('newest')

  const filtered = useMemo(() => {
    return rows
      .filter((r) => (search.trim() ? r.title.toLowerCase().includes(search.trim().toLowerCase()) : true))
      .filter((r) => (category === 'all' ? true : r.category === category))
      .filter((r) => (locale === 'all' ? true : r.langs.includes(locale)))
      .sort((a, b) => (order === 'newest' ? (a.date > b.date ? -1 : 1) : a.date > b.date ? 1 : -1))
  }, [rows, search, category, locale, order])

  const gridCols = '1fr 110px 230px 70px'

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Blog</h1>
        <Link
          href="/shalom-chutzpah/posts/new"
          style={{
            background: 'var(--accent)',
            color: '#fff',
            padding: '0.6rem 1.2rem',
            fontSize: '0.85rem',
            fontWeight: 600,
            borderRadius: 6,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            textDecoration: 'none',
          }}
        >
          + New post
        </Link>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title…"
          style={{
            flex: '1 1 220px',
            minWidth: 0,
            maxWidth: '100%',
            boxSizing: 'border-box',
            padding: '0.5rem 0.75rem',
            background: 'var(--accent-dim)',
            border: '1px solid var(--accent-mid)',
            borderRadius: 4,
            color: 'inherit',
            fontSize: '16px',
          }}
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
          style={selectStyle}
        >
          <option value="all">All categories</option>
          <option value="technical">Technical</option>
          <option value="non-technical">Non-technical</option>
        </select>
        <select value={locale} onChange={(e) => setLocale(e.target.value as typeof locale)} style={selectStyle}>
          <option value="all">All locales</option>
          {ALL_LOCALES.map((l) => (
            <option key={l} value={l}>
              Translated to {l.toUpperCase()}
            </option>
          ))}
        </select>
        <select value={order} onChange={(e) => setOrder(e.target.value as typeof order)} style={selectStyle}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      <style>{`
        .admin-posts-row { transition: background 0.15s ease; }
        .admin-posts-row:hover { background: var(--accent-dim); }
        @media (max-width: 640px) {
          .admin-posts-header { display: none !important; }
          .admin-posts-row {
            display: flex !important;
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 0.5rem !important;
          }
        }
      `}</style>

      <div style={{ border: '1px solid var(--white-10)', borderRadius: 8, overflow: 'hidden' }}>
        <div
          className="admin-posts-header"
          style={{
            display: 'grid',
            gridTemplateColumns: gridCols,
            gap: '1rem',
            padding: '0.75rem 1.25rem',
            borderBottom: '1px solid var(--white-15)',
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--white-60)',
          }}
        >
          <span>Title</span>
          <span>Date</span>
          <span>Locales</span>
          <span />
        </div>

        {filtered.length === 0 && (
          <div style={{ padding: '2rem 1.25rem', textAlign: 'center', color: 'var(--white-60)', fontSize: '0.9rem' }}>
            No posts match these filters.
          </div>
        )}

        {filtered.map((row, i) => (
          <div
            key={row.slug}
            className="admin-posts-row"
            style={{
              display: 'grid',
              gridTemplateColumns: gridCols,
              gap: '1rem',
              alignItems: 'center',
              padding: '0.85rem 1.25rem',
              borderBottom: i === filtered.length - 1 ? 'none' : '1px solid var(--white-8)',
              fontSize: '0.9rem',
            }}
          >
            <span>{row.title}</span>
            <span style={{ color: 'var(--white-60)', fontSize: '0.85rem' }}>{row.date}</span>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {ALL_LOCALES.map((l) => {
                const present = row.langs.includes(l)
                return (
                  <span
                    key={l}
                    title={present ? undefined : `Missing ${l.toUpperCase()} translation`}
                    style={{
                      display: 'inline-flex',
                      padding: '0.15rem 0.5rem',
                      fontSize: '0.7rem',
                      borderRadius: 4,
                      textTransform: 'uppercase',
                      border: `1px ${present ? 'solid' : 'dashed'} ${present ? 'var(--accent-mid)' : 'var(--white-20)'}`,
                      color: present ? 'var(--accent)' : 'var(--white-30)',
                    }}
                  >
                    {l}
                  </span>
                )
              })}
            </div>
            <Link
              href={`/shalom-chutzpah/posts/${row.slug}/edit`}
              style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.85rem', textDecoration: 'none' }}
            >
              Edit →
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}

const selectStyle = {
  padding: '0.5rem 0.75rem',
  maxWidth: '100%',
  boxSizing: 'border-box' as const,
  background: 'var(--accent-dim)',
  border: '1px solid var(--accent-mid)',
  borderRadius: 4,
  color: 'inherit',
  fontSize: '16px',
}
