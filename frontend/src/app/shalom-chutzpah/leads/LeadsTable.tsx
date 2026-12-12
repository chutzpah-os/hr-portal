'use client'

import { useMemo, useState } from 'react'

interface LeadsRow {
  id: string
  search: string
  cells: string[]
}

export interface LeadsTab {
  key: string
  label: string
  headers: string[]
  rows: LeadsRow[]
}

interface LeadsTableProps {
  tabs: LeadsTab[]
}

export default function LeadsTable({ tabs }: LeadsTableProps) {
  const [activeKey, setActiveKey] = useState(tabs[0]?.key)
  const [search, setSearch] = useState('')

  const active = tabs.find((t) => t.key === activeKey) ?? tabs[0]

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return active?.rows ?? []
    return (active?.rows ?? []).filter((r) => r.search.toLowerCase().includes(q))
  }, [active, search])

  const gridCols = active ? `repeat(${active.headers.length}, 1fr)` : '1fr'

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>
        Leads
      </h1>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
        {tabs.map((tab) => {
          const isActive = tab.key === active?.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveKey(tab.key)
                setSearch('')
              }}
              style={{
                padding: '0.4rem 0.9rem',
                borderRadius: 4,
                border: `1px solid ${isActive ? 'var(--accent)' : 'var(--white-30)'}`,
                background: isActive ? 'var(--accent)' : 'none',
                color: isActive ? '#fff' : 'inherit',
                fontSize: '0.8rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {tab.label} ({tab.rows.length})
            </button>
          )
        })}
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email…"
        style={{
          width: '100%',
          maxWidth: 320,
          boxSizing: 'border-box',
          padding: '0.5rem 0.75rem',
          background: 'var(--accent-dim)',
          border: '1px solid var(--accent-mid)',
          borderRadius: 4,
          color: 'inherit',
          fontSize: '16px',
          marginBottom: '1.25rem',
        }}
      />

      <style>{`
        .admin-leads-row { transition: background 0.15s ease; }
        .admin-leads-row:hover { background: var(--accent-dim); }
        @media (max-width: 640px) {
          .admin-leads-header { display: none !important; }
          .admin-leads-row {
            display: flex !important;
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 0.3rem !important;
          }
        }
      `}</style>

      <div style={{ border: '1px solid var(--white-10)', borderRadius: 8, overflow: 'hidden' }}>
        {active && (
          <div
            className="admin-leads-header"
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
            {active.headers.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div style={{ padding: '2rem 1.25rem', textAlign: 'center', color: 'var(--white-60)', fontSize: '0.9rem' }}>
            No entries yet.
          </div>
        )}

        {filtered.map((row, i) => (
          <div
            key={row.id}
            className="admin-leads-row"
            style={{
              display: 'grid',
              gridTemplateColumns: gridCols,
              gap: '1rem',
              alignItems: 'center',
              padding: '0.85rem 1.25rem',
              borderBottom: i === filtered.length - 1 ? 'none' : '1px solid var(--white-8)',
              fontSize: '0.9rem',
              wordBreak: 'break-word',
            }}
          >
            {row.cells.map((cell, idx) => (
              <span key={idx} style={idx === row.cells.length - 1 ? { color: 'var(--white-60)', fontSize: '0.85rem' } : undefined}>
                {cell}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
