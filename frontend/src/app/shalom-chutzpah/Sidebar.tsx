'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/shalom-chutzpah', label: 'Dashboard', exact: true },
  { href: '/shalom-chutzpah/leads', label: 'Leads', exact: false },
  { href: '/shalom-chutzpah/posts', label: 'Blog', exact: false },
  { href: '/shalom-chutzpah/books', label: 'Writing', exact: false },
  { href: '/shalom-chutzpah/about-chapters', label: 'About', exact: false },
  { href: '/shalom-chutzpah/lab', label: 'Lab', exact: false },
  { href: '/shalom-chutzpah/challenges', label: 'Challenges', exact: false },
  { href: '/shalom-chutzpah/home', label: 'Home', exact: false },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  if (pathname === '/shalom-chutzpah/login') return null

  async function handleLogout() {
    await fetch('/api/shalom-chutzpah/logout', { method: 'POST' })
    router.push('/shalom-chutzpah/login')
    router.refresh()
  }

  return (
    <nav
      className="annex-sidebar"
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: 220,
        flexShrink: 0,
        minHeight: '100vh',
        padding: '1.5rem 1rem',
        borderRight: '1px solid var(--white-15)',
      }}
    >
      <div className="annex-sidebar-nav" style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
        {NAV_ITEMS.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                textTransform: 'uppercase',
                fontSize: '0.85rem',
                letterSpacing: '0.05em',
                padding: '0.6rem 0.8rem',
                borderRadius: 4,
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                color: active ? '#fff' : 'inherit',
                background: active ? 'var(--accent)' : 'transparent',
              }}
            >
              {item.label}
            </Link>
          )
        })}

        <button
          onClick={handleLogout}
          style={{
            marginTop: '0.75rem',
            background: 'none',
            border: '1px solid var(--white-30)',
            color: 'inherit',
            padding: '0.5rem 0.9rem',
            fontSize: '0.8rem',
            borderRadius: 4,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          Log out
        </button>
      </div>
    </nav>
  )
}
