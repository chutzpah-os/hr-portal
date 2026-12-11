import type { Metadata } from 'next'
import AdminNav from './AdminNav'

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: '#000', color: 'rgba(240,240,250,0.9)', minHeight: '100vh' }}>
      <AdminNav />
      <main style={{ padding: '2rem', maxWidth: 960, margin: '0 auto' }}>{children}</main>
    </div>
  )
}
