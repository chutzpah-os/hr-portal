'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

export default function AdminNav() {
  const pathname = usePathname()
  const router = useRouter()

  if (pathname === '/admin/login') return null

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <nav
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 2rem',
        borderBottom: '1px solid rgba(240,240,250,0.15)',
      }}
    >
      <div style={{ display: 'flex', gap: '1.5rem' }}>
        <Link href="/admin/posts" style={{ textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '0.05em' }}>
          Posts
        </Link>
      </div>
      <button
        onClick={handleLogout}
        style={{
          background: 'none',
          border: '1px solid rgba(240,240,250,0.3)',
          color: 'inherit',
          padding: '0.4rem 0.9rem',
          fontSize: '0.8rem',
          cursor: 'pointer',
        }}
      >
        Log out
      </button>
    </nav>
  )
}
