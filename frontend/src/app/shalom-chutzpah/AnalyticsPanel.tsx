'use client'

import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import type { PageviewSummary, LeadsSummary } from '@/lib/analytics'

const VIEWS_COLOR = '#D4775A'
const UNIQUES_COLOR = '#1D4ED8'

function Tile({ label, value, caption }: { label: string; value: number; caption: string }) {
  return (
    <div style={{ padding: '1.25rem', border: '1px solid var(--white-15)', borderRadius: 8 }}>
      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent)', marginBottom: '0.4rem' }}>
        {label}
      </div>
      <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{value.toLocaleString()}</div>
      <div style={{ fontSize: '0.85rem', color: 'var(--white-60)' }}>{caption}</div>
    </div>
  )
}

function formatDay(day: string): string {
  const [, month, date] = day.split('-')
  return `${date}/${month}`
}

interface AnalyticsPanelProps {
  pageviews: PageviewSummary
  leads: LeadsSummary
}

export default function AnalyticsPanel({ pageviews, leads }: AnalyticsPanelProps) {
  const trendData = pageviews.trend.map((p) => ({ ...p, label: formatDay(p.day) }))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem', maxWidth: 900 }}>
        <Tile label="Page views" value={pageviews.totalViews} caption="last 30 days (consented visits)" />
        <Tile label="Unique visitors" value={pageviews.totalUniques} caption="last 30 days (consented visits)" />
        <Tile label="Leads" value={leads.totalUnique} caption="unique people who left info" />
      </div>

      <div>
        <h2 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--white-60)', marginBottom: '0.75rem' }}>
          Views & unique visitors — last 30 days
        </h2>
        <div style={{ width: '100%', maxWidth: 900, height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--white-15)" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--white-55)' }} axisLine={{ stroke: 'var(--white-20)' }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--white-55)' }} axisLine={false} tickLine={false} width={32} />
              <Tooltip
                contentStyle={{ background: 'rgb(255,255,255)', border: '1px solid var(--white-15)', borderRadius: 6, fontSize: '0.8rem' }}
                labelStyle={{ color: 'var(--white-100)', fontWeight: 600 }}
              />
              <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
              <Area type="monotone" dataKey="views" name="Views" stroke={VIEWS_COLOR} fill={VIEWS_COLOR} fillOpacity={0.15} strokeWidth={2} />
              <Area type="monotone" dataKey="uniques" name="Unique visitors" stroke={UNIQUES_COLOR} fill={UNIQUES_COLOR} fillOpacity={0.12} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <h2 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--white-60)', marginBottom: '0.75rem' }}>
          Leads by source
        </h2>
        <div style={{ width: '100%', maxWidth: 900, height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={leads.bySource} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--white-15)" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--white-55)' }} axisLine={{ stroke: 'var(--white-20)' }} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--white-55)' }} axisLine={false} tickLine={false} width={32} />
              <Tooltip
                contentStyle={{ background: 'rgb(255,255,255)', border: '1px solid var(--white-15)', borderRadius: 6, fontSize: '0.8rem' }}
                labelStyle={{ color: 'var(--white-100)', fontWeight: 600 }}
              />
              <Bar dataKey="count" name="Submissions" fill={VIEWS_COLOR} radius={[4, 4, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
